import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Studio, Exhibit } from './stage'

// A shelf with a head-on reading plane for inspecting product screens.
export function screens(images: HTMLImageElement[], phone: boolean) {
  return ({ scene, paint, canvas }: Studio): Exhibit => {
    const group = new T.Group()
    scene.add(group, new T.HemisphereLight(0xfffaf4, 0x535363, 1.65))
    const key = new T.DirectionalLight(0xffffff, 3.8)
    key.position.set(-4, 6, 3)
    const rim = new T.DirectionalLight(0xffad91, 2.4)
    rim.position.set(6, 1, -3)
    scene.add(key, rim)
    const rail = new T.MeshStandardMaterial({ color: 0x9c9b9f, metalness: 0.62, roughness: 0.27 })
    const textures: T.Texture[] = []
    const cards = images.map((img) => {
      const texture = new T.Texture(img)
      texture.colorSpace = T.SRGBColorSpace
      texture.needsUpdate = true
      texture.anisotropy = 4
      textures.push(texture)
      const width = (2 * img.naturalWidth) / img.naturalHeight
      const card = new T.Group()
      if (phone) {
        // A rounded phone back must stay inside the cutout corners.
        const shape = new T.Shape()
        const x = width / 2,
          y = 1,
          r = 0.145
        shape.moveTo(-x + r, -y)
        shape.lineTo(x - r, -y)
        shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0)
        shape.lineTo(x, y - r)
        shape.absarc(x - r, y - r, r, 0, Math.PI / 2)
        shape.lineTo(-x + r, y)
        shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI)
        shape.lineTo(-x, -y + r)
        shape.absarc(-x + r, -y + r, r, Math.PI, 1.5 * Math.PI)
        const shell = new T.ExtrudeGeometry(shape, {
          depth: 0.07,
          bevelSize: 0.008,
          bevelThickness: 0.008,
          bevelSegments: 2,
        })
        shell.translate(0, 0, -0.04)
        card.add(new T.Mesh(shell, rail))
      } else
        card.add(new T.Mesh(new RoundedBoxGeometry(width + 0.025, 2.025, 0.095, 3, 0.046), rail))
      const panel = new T.Mesh(
        new T.PlaneGeometry(width, 2),
        new T.MeshBasicMaterial({ map: texture, alphaTest: 0.45 }),
      )
      panel.position.z = 0.05
      card.add(panel)
      group.add(card)
      return { card, panel, width }
    })
    let position = 0,
      target = 0,
      initial = true
    const surface = canvas.parentElement!
    let start: number | undefined
    let dragOffset = 0
    function grab(e: PointerEvent) {
      if (e.isPrimary && e.button === 0) start = e.clientX
    }
    function pull(e: PointerEvent) {
      if (!e.isPrimary || start === undefined) return
      dragOffset = T.MathUtils.clamp((start - e.clientX) / (canvas.clientWidth * 0.44), -0.92, 0.92)
      paint()
    }
    function release() {
      if (start !== undefined) position += dragOffset
      start = undefined
      dragOffset = 0
      paint()
    }
    surface.addEventListener('pointerdown', grab)
    surface.addEventListener('pointermove', pull)
    surface.addEventListener('lostpointercapture', release)
    surface.addEventListener('pointercancel', release)
    return {
      update(i) {
        if (initial) {
          position = i
          initial = false
        }
        // Find the nearest copy of this screen, even during a wraparound drag.
        target = i + Math.round((position - i) / cards.length) * cards.length
      },
      frame(ratio, dt) {
        const blend = 1 - Math.exp(-dt * 13)
        position += (target - position) * blend
        if (Math.abs(target - position) < 0.001) {
          position = target = T.MathUtils.euclideanModulo(target, cards.length)
        }
        const current = position + dragOffset
        // A spread of three phones, or one full-width desktop. Keep the reading
        // plane square to the viewer and leave the side screens legible.
        const size = phone ? Math.min(0.94, ratio / 1.38) : 1
        group.scale.setScalar(size)
        cards.forEach(({ card, panel, width }, index) => {
          let offset = index - current
          offset -= Math.round(offset / cards.length) * cards.length
          const distance = Math.abs(offset)
          card.visible = distance < (phone ? 1.5 : 1)
          if (!card.visible) return
          if (!phone) {
            const fit = Math.min(0.94, (ratio * 1.88) / width)
            card.position.set(offset * ratio * 2.08, 0, -distance)
            card.rotation.y = -offset * 0.22
            card.scale.setScalar(fit * (1 - 0.1 * distance))
            return
          }
          // Recede behind the front device as the trio wraps around.
          const side = Math.min(1, distance)
          const x = distance <= 1 ? distance : 3 - 2 * distance
          card.position.set(Math.sign(offset) * x * 0.85, -0.035 * side, -side * 0.72)
          card.rotation.set(0, -Math.sign(offset) * x * 0.23, -Math.sign(offset) * x * 0.117)
          card.scale.setScalar(1 - side * 0.17)
          panel.material.color.setScalar(1 - side * 0.22)
        })
        canvas.toggleAttribute('data-settled', position === target && dragOffset === 0)
        return target !== position
      },
      dispose() {
        textures.forEach((t) => t.dispose())
        surface.removeEventListener('pointerdown', grab)
        surface.removeEventListener('pointermove', pull)
        surface.removeEventListener('lostpointercapture', release)
        surface.removeEventListener('pointercancel', release)
      },
    }
  }
}
