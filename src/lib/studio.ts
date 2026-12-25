import * as T from 'three'

// Render while a transition is settling or a pointer is moving. Both studies
// have HTML controls that stay usable if WebGL can't start or loses its context.
export function studio(
  host: HTMLElement,
  reduced: boolean,
  onLoss: () => void,
  choose: (index: number) => void,
  rotate?: (delta: number) => void,
) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  const canvas = renderer.domElement
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))
  host.appendChild(canvas)
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 80)
  camera.position.z = 18
  const key = new T.DirectionalLight(0xfffaff, 2.1)
  key.position.set(-4, 7, 5)
  const rim = new T.DirectionalLight(0xb9caff, 2)
  rim.position.set(6, 1, -1)
  scene.add(key, rim, new T.HemisphereLight(0xffffff, 0x94a9e3, 1.66))
  const targets: T.Object3D[] = []
  const ray = new T.Raycaster()
  const mouse = new T.Vector2()
  let x = 0,
    y = 0,
    frame = 0,
    last = 0,
    visible = false,
    gone = false
  let render: (ease: number, x: number, y: number) => boolean = () => false
  function draw(time: number) {
    frame = 0
    if (!visible || gone) return
    const again = render(reduced ? 1 : 1 - Math.exp(-Math.min(50, time - last) / 105), x, y)
    last = time
    renderer.render(scene, camera)
    if (again && !reduced) invalidate()
  }
  function invalidate() {
    if (!frame && visible && !gone) frame = requestAnimationFrame(draw)
  }
  function hit(e: MouseEvent) {
    mouse.set((2 * e.offsetX) / host.clientWidth - 1, 1 - (2 * e.offsetY) / host.clientHeight)
    ray.setFromCamera(mouse, camera)
    const first = ray.intersectObjects(targets, false)[0]
    return first ? targets.indexOf(first.object) : -1
  }
  let startX: number | null = null,
    dragged = false
  function press(e: PointerEvent) {
    if (!rotate || !e.isPrimary) return
    startX = e.clientX
    dragged = false
    canvas.setPointerCapture(e.pointerId)
  }
  function release() {
    startX = null
  }
  function tap(e: MouseEvent) {
    if (dragged) return
    const i = hit(e)
    if (i >= 0) choose(i)
  }
  function move(e: PointerEvent) {
    if (startX !== null && rotate) {
      const delta = e.clientX - startX
      if (!dragged && Math.abs(delta) < 5) return
      dragged = true
      rotate(delta / host.clientWidth)
      startX = e.clientX
      invalidate()
      return
    }
    if (e.pointerType !== 'mouse') return
    canvas.style.cursor = hit(e) >= 0 ? 'pointer' : 'default'
    if (!reduced) {
      x = mouse.x
      y = mouse.y
      invalidate()
    }
  }
  function leave() {
    x = y = 0
    invalidate()
  }
  function loss() {
    canvas.hidden = true
    onLoss()
  }
  canvas.addEventListener('webglcontextlost', loss)
  canvas.addEventListener('click', tap)
  canvas.addEventListener('pointerdown', press)
  canvas.addEventListener('lostpointercapture', release)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerleave', leave)
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    invalidate()
  })
  io.observe(host)
  const ro = new ResizeObserver(() => {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    const half = Math.max(3.55, (3.98 * h) / w)
    camera.top = half
    camera.bottom = -half
    camera.right = (half * w) / h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
    invalidate()
  })
  ro.observe(host)
  function dispose() {
    gone = true
    cancelAnimationFrame(frame)
    io.disconnect()
    ro.disconnect()
    canvas.removeEventListener('webglcontextlost', loss)
    canvas.removeEventListener('click', tap)
    canvas.removeEventListener('pointerdown', press)
    canvas.removeEventListener('lostpointercapture', release)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerleave', leave)
    const resources = new Set<{ dispose: () => void }>()
    scene.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        resources.add(obj.geometry)
        for (const mat of [obj.material].flat()) {
          resources.add(mat)
          if (mat.map) resources.add(mat.map)
        }
      }
    })
    resources.forEach((r) => r.dispose())
    renderer.dispose()
    canvas.remove()
  }
  return {
    scene,
    camera,
    targets,
    dispose,
    invalidate,
    animate(fn: typeof render) {
      render = fn
      invalidate()
    },
  }
}
