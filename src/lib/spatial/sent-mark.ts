import { flutedGlass } from './fluted-glass'
import type { Exhibit, Studio } from './stage'

export function sentMark({ scene, canvas, paint }: Studio): Exhibit {
  const glass = flutedGlass('receipt')
  scene.add(glass)
  const { pointer, flexAmount, reveal, viewport } = glass.material.uniforms
  const surface = canvas.parentElement!
  const target = pointer.value.clone()
  let hovering = false
  let sentAt = 0

  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !sentAt) return
    const box = canvas.getBoundingClientRect()
    target.set((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height)
    if (!hovering) pointer.value.copy(target)
    hovering = true
    paint()
  }
  function leave() {
    hovering = false
    paint()
  }
  surface.addEventListener('pointermove', move)
  surface.addEventListener('pointerleave', leave)

  return {
    update(value) {
      sentAt = value
    },
    frame(_aspect, delta) {
      viewport.value.set(canvas.clientWidth, canvas.clientHeight)
      // Each pane eases independently in the shader. Stop rendering at rest.
      const progress = sentAt ? Math.min(1, (performance.now() - sentAt) / 1200) : 0
      reveal.value = progress
      pointer.value.lerp(target, 1 - Math.exp(-delta * 20))
      const flex = hovering ? 1 : 0
      flexAmount.value += (flex - flexAmount.value) * (1 - Math.exp(-delta * 14))
      if (Math.abs(flex - flexAmount.value) < 0.002) flexAmount.value = flex
      return (sentAt > 0 && progress < 1) || flexAmount.value !== flex ||
        pointer.value.distanceToSquared(target) > 1e-8
    },
    dispose() {
      surface.removeEventListener('pointermove', move)
      surface.removeEventListener('pointerleave', leave)
    },
  }
}
