import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Studio, Exhibit } from './stage'

// The book is the home index preview. The case study uses the live timetable.
export async function register() {
  const image = new Image()
  image.src = '/assets/ee-institution/register/0.webp'
  await image.decode()
  return ({ scene, canvas, paint }: Studio): Exhibit => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const book = new T.Group()
    scene.add(book, new T.HemisphereLight(0xfffcf4, 0x897251, 1.96))
    const sun = new T.DirectionalLight(0xfff1cc, 2.8)
    sun.position.set(-5, 7, 4)
    const rim = new T.DirectionalLight(0xffefcf, 3)
    rim.position.set(6, 1, -1)
    scene.add(sun, rim)
    const map = new T.Texture(image)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    map.needsUpdate = true
    function slab(w: number, h: number, d: number, z: number, color: number) {
      const shape = new T.Mesh(
        new RoundedBoxGeometry(w, h, d, 2, Math.min(0.018, d / 2)),
        new T.MeshStandardMaterial({ color, roughness: 0.5 }),
      )
      shape.position.z = z
      book.add(shape)
      return shape
    }
    const navy = 0x102638
    slab(1.48, 1.835, 0.05, -0.147, navy)
    for (let i = 0; i < 6; i++)
      slab(1.425, 1.78, 0.021, -0.11 + 0.021 * i, i % 2 ? 0xf9efd9 : 0xd9cdb5)
    ;[0xf1ba4d, 0xc96a49, 0x82accb, 0xf6c059, 0x7d9bb5, 0xd66e46, 0xecc273].forEach((tint, i) => {
      const tab = slab(0.18, 0.198, 0.026, -0.012 - i * 0.014, tint)
      tab.position.set(i === 0 ? 0.799 : 0.751, 0.712 - i * 0.237, -0.012 - i * 0.014)
    })
    const brass = new T.MeshStandardMaterial({ color: 0xf8c56d, roughness: 0.24, metalness: 0.48 })
    const ring = new T.TorusGeometry(0.124, 0.016, 14, 54)
    const hole = new T.CircleGeometry(0.032, 22)
    const shadow = new T.MeshBasicMaterial({ color: 0x06121b })
    for (let i = 0; i < 12; i++) {
      const coil = new T.Mesh(ring, brass)
      const y = 0.797 - 0.145 * i
      coil.rotation.x = Math.PI / 2 + 0.065
      coil.position.set(-0.772, y, -0.041)
      const punch = new T.Mesh(hole, shadow)
      punch.position.set(-0.661, y, 0.012)
      book.add(coil, punch)
    }
    const paper = new T.Mesh(new T.PlaneGeometry(1.44, 1.8), new T.MeshBasicMaterial({ map }))
    paper.position.z = 0.006
    book.add(paper)
    let aimX = 0,
      aimY = 0,
      yaw = 0,
      tilt = 0
    const surface = canvas.parentElement!
    function move(e: PointerEvent) {
      if (!e.isPrimary || reduced) return
      const rect = canvas.getBoundingClientRect()
      aimX = (e.clientX - rect.left) / rect.width - 0.5
      aimY = (e.clientY - rect.top) / rect.height - 0.5
      paint()
    }
    function rest() {
      aimX = aimY = 0
      paint()
    }
    surface.addEventListener('pointermove', move)
    surface.addEventListener('pointerleave', rest)
    return {
      update() {},
      frame(aspect, dt) {
        const blend = reduced ? 1 : 1 - Math.exp(-dt * 13)
        yaw += (aimX - yaw) * blend
        tilt += (aimY - tilt) * blend
        book.rotation.set(0.23 + tilt * 0.23, -0.37 + yaw * 0.5, -0.16)
        book.scale.setScalar(Math.min(aspect * 0.99, 0.87))
        return Math.abs(aimX - yaw) + Math.abs(aimY - tilt) > 0.001
      },
      dispose() {
        surface.removeEventListener('pointermove', move)
        surface.removeEventListener('pointerleave', rest)
        map.dispose()
      },
    }
  }
}
