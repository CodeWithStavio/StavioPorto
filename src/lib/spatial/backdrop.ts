import * as T from 'three'
import { flutedGlass } from './fluted-glass'
import type { Exhibit, Studio } from './stage'

export function backdrop({ scene, paint, canvas }: Studio): Exhibit {
  const glass = flutedGlass()
  const u = glass.material.uniforms
  const tint = new T.Color()
  const pointer = new T.Vector2()
  scene.add(glass)

  let home = false
  let first = true
  let hovering = false
  function leave() {
    if (!hovering) return
    hovering = false
    paint()
  }
  function move(event: PointerEvent) {
    if (event.pointerType === 'touch' || !home || !u.reveal.value) return
    if (!(event.target instanceof Element && event.target.closest('.introduction'))) {
      leave()
      return
    }
    pointer.set(event.clientX / innerWidth, event.clientY / innerHeight)
    if (!u.flexAmount.value) u.pointer.value.copy(pointer)
    hovering = true
    paint()
  }
  function scroll() {
    leave()
    const reveal = home ? 1 - T.MathUtils.clamp(scrollY / (innerHeight * 0.85), 0, 1) : 0
    if (reveal === u.reveal.value) return
    u.reveal.value = reveal
    paint()
  }
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('resize', scroll)
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('blur', leave)
  document.addEventListener('pointerleave', leave)
  return {
    update(index, color) {
      tint.setHex(color, T.LinearSRGBColorSpace)
      home = index === 0
      if (!home) u.flexAmount.value = 0
      scroll()
    },
    frame(_aspect, delta) {
      const blend = first ? 1 : 1 - Math.exp(-delta * 10)
      first = false
      u.viewport.value.set(canvas.clientWidth, canvas.clientHeight)
      const centre = u.pointer.value
      centre.lerp(pointer, 1 - Math.exp(-delta * 20))
      const moving = centre.distanceToSquared(pointer) > 1e-8
      if (!moving) centre.copy(pointer)
      const target = hovering ? 1 : 0
      u.flexAmount.value += (target - u.flexAmount.value) * (1 - Math.exp(-delta * 14))
      if (Math.abs(target - u.flexAmount.value) < 0.002) u.flexAmount.value = target
      const color = u.tint.value.lerp(tint, blend)
      return (
        moving ||
        u.flexAmount.value !== target ||
        Math.abs(color.r - tint.r) + Math.abs(color.g - tint.g) + Math.abs(color.b - tint.b) > 0.001
      )
    },
    dispose() {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('blur', leave)
      document.removeEventListener('pointerleave', leave)
    },
  }
}
