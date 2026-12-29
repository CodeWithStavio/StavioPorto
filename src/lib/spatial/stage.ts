import * as T from 'three'

export type Studio = {
  scene: T.Scene
  camera: T.OrthographicCamera
  paint: () => void
  canvas: HTMLCanvasElement
}
export type Exhibit = {
  update: (index: number, focus: number) => void
  frame: (ratio: number, delta: number) => boolean
  dispose?: () => void
}

// One demand-driven renderer per visible exhibit. No perpetual animation loop.
export function mount(
  canvas: HTMLCanvasElement,
  make: (studio: Studio) => Exhibit,
  ready: () => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80)
  camera.position.z = 12
  let frame = 0,
    last = 0,
    disposed = false,
    first = true
  function paint() {
    if (!disposed && !frame && !document.hidden) frame = requestAnimationFrame(draw)
  }
  function draw(time: number) {
    frame = 0
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (!width || !height || disposed || document.hidden) return
    const density = Math.min(window.devicePixelRatio, 2, 1600 / Math.max(width, height))
    const w = Math.round(width * density),
      h = Math.round(height * density)
    if (w !== canvas.width || h !== canvas.height) renderer.setSize(w, h, false)
    const ratio = width / height
    camera.left = -ratio
    camera.right = ratio
    camera.updateProjectionMatrix()
    if (exhibit.frame(ratio, Math.min(40, time - last) / 1000)) paint()
    last = time
    renderer.render(scene, camera)
    if (first) {
      first = false
      ready()
    }
  }
  const exhibit = make({ scene, camera, paint, canvas })
  const size = new ResizeObserver(paint)
  size.observe(canvas)
  document.addEventListener('visibilitychange', paint)
  paint()
  return {
    update(index: number, focus: number) {
      exhibit.update(index, focus)
      paint()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      size.disconnect()
      document.removeEventListener('visibilitychange', paint)
      exhibit.dispose?.()
      const materials = new Set<T.Material>(),
        geometries = new Set<T.BufferGeometry>()
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh || obj instanceof T.Line || obj instanceof T.Points) {
          geometries.add(obj.geometry)
          for (const material of Array.isArray(obj.material) ? obj.material : [obj.material])
            materials.add(material)
          if (obj instanceof T.InstancedMesh) obj.dispose()
        }
      })
      materials.forEach((m) => m.dispose())
      geometries.forEach((g) => g.dispose())
      renderer.dispose()
    },
  }
}
