import * as THREE from 'three'
import { boardTexture } from './board'

export function device(
  host: HTMLElement,
  reduced: boolean,
  onLoss: () => void,
  choose: (index: number) => void,
) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  const canvas = renderer.domElement
  function lost() {
    canvas.hidden = true
    onLoss()
  }
  canvas.addEventListener('webglcontextlost', lost)
  host.appendChild(canvas)
  const scene = new THREE.Scene(),
    camera = new THREE.OrthographicCamera(-4, 4, 4, -4, 0.1, 80)
  camera.position.z = 12
  const stack = new THREE.Group()
  scene.add(stack, new THREE.HemisphereLight(0xffffff, 0x758895, 2.4))
  const key = new THREE.DirectionalLight(0xffffff, 3.8)
  key.position.set(4, 5, 4)
  const rim = new THREE.DirectionalLight(0xffad91, 3)
  rim.position.set(-5, -1, 1)
  scene.add(key, rim)
  const outline = new THREE.Shape()
  outline.moveTo(-0.71, -2.1)
  outline.lineTo(0.71, -2.1)
  outline.absarc(0.71, -1.78, 0.32, -Math.PI / 2, 0)
  outline.lineTo(1.03, 1.78)
  outline.absarc(0.71, 1.78, 0.32, 0, Math.PI / 2)
  outline.lineTo(-0.71, 2.1)
  outline.absarc(-0.71, 1.78, 0.32, Math.PI / 2, Math.PI)
  outline.lineTo(-1.03, -1.78)
  outline.absarc(-0.71, -1.78, 0.32, Math.PI, Math.PI * 1.5)
  const slab = new THREE.ExtrudeGeometry(outline, {
    depth: 0.07,
    bevelSegments: 3,
    bevelSize: 0.014,
    bevelThickness: 0.014,
  })
  slab.translate(0, 0, -0.035)
  const etching = new THREE.PlaneGeometry(1.9, 3.8)
  const boards: THREE.MeshBasicMaterial[] = []
  const parts = Array.from({ length: 7 }, (_, i) => {
    const mesh = new THREE.Mesh(
      slab,
      new THREE.MeshStandardMaterial({
        color: i % 2 ? 0x455058 : 0x1e252a,
        roughness: 0.27,
        metalness: 0.65,
      }),
    )
    stack.add(mesh)
    if (i > 0) {
      const ink = new THREE.MeshBasicMaterial({ map: boardTexture(i), transparent: true })
      boards.push(ink)
      const board = new THREE.Mesh(etching, ink)
      board.position.z = 0.054
      mesh.add(board)
    }
    return mesh
  })
  const texture = new THREE.TextureLoader().load('/assets/rings/iphone/book.webp', () =>
    invalidate(),
  )
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8)
  texture.colorSpace = THREE.SRGBColorSpace
  const glass = new THREE.PlaneGeometry(2.09, 4.32)
  const front = new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.3 })
  const screen = new THREE.Mesh(glass, front)
  screen.position.z = 0.063
  parts[0].add(screen)
  parts.forEach((part, i) => {
    part.position.z = (3 - i) * 0.106
  })
  let selected = 0,
    spread = 0,
    x = 0,
    y = 0,
    frame = 0,
    visible = false,
    disposed = false
  let last = 0
  function draw(time: number) {
    frame = 0
    if (disposed || !visible) return
    const ease = reduced ? 1 : 1 - Math.exp(-Math.min(40, time - last) / 100)
    last = time
    let distance = 0
    function step(current: number, target: number) {
      distance += Math.abs(current - target)
      return current + (target - current) * ease
    }
    spread = step(spread, selected ? 1 : 0)
    stack.rotation.x = step(stack.rotation.x, -0.045 - 0.425 * spread + y)
    stack.rotation.y = step(stack.rotation.y, -0.115 - 0.865 * spread + x)
    stack.rotation.z = 0.067 - 0.197 * spread
    // Close up on the confirmation screen, then pull back as the boards separate.
    camera.zoom = 1.44 - 0.44 * spread
    camera.updateProjectionMatrix()
    parts.forEach((part, i) => {
      // Make room on the camera side of the selected board so its face stays visible.
      const offset = selected ? (i < selected ? 1.15 : i === selected ? -0.9 : -1.15) : 0
      part.position.z = step(part.position.z, (3 - i) * (0.106 + spread * 0.464) + offset)
      const focus = i === selected && i !== 0
      part.rotation.y = step(part.rotation.y, focus ? 0.42 : 0)
      part.position.y = step(part.position.y, focus ? 0.3 : 0)
      if (i) boards[i - 1].opacity = focus ? 1 : 0.32
      part.material.emissive.setHex(focus ? 0xc01807 : 0x000000)
    })
    renderer.render(scene, camera)
    if (distance > 0.001 && !reduced) invalidate()
  }
  function invalidate() {
    if (!frame && visible && !disposed) frame = requestAnimationFrame(draw)
  }
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    invalidate()
  })
  observer.observe(host)
  const resize = new ResizeObserver(() => {
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    const half = Math.max(3.55, (3.56 * h) / w)
    camera.top = half
    camera.bottom = -half
    camera.right = (half * w) / h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(1800 / Math.max(w, h), Math.max(2, window.devicePixelRatio)))
    renderer.setSize(w, h)
    invalidate()
  })
  resize.observe(host)
  const ray = new THREE.Raycaster()
  function hit(e: MouseEvent) {
    const point = new THREE.Vector2(
      (2 * e.offsetX) / host.clientWidth - 1,
      1 - (2 * e.offsetY) / host.clientHeight,
    )
    ray.setFromCamera(point, camera)
    const first = ray.intersectObjects(parts, false)[0]
    return first ? parts.indexOf(first.object as (typeof parts)[number]) : -1
  }
  function tap(e: MouseEvent) {
    const index = hit(e)
    if (index >= 0) choose(index === 0 && !selected ? 1 : index)
  }
  function move(e: PointerEvent) {
    canvas.style.cursor = hit(e) >= 0 ? 'pointer' : 'default'
    if (e.pointerType !== 'mouse' || reduced) return
    x = (e.offsetX / host.clientWidth - 0.5) * 0.31
    y = (e.offsetY / host.clientHeight - 0.5) * 0.22
    invalidate()
  }
  function reset() {
    x = y = 0
    invalidate()
  }
  canvas.addEventListener('click', tap)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerleave', reset)
  return {
    select(i: number) {
      selected = i
      invalidate()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('click', tap)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', reset)
      for (const resource of [
        slab,
        etching,
        ...boards.map((m) => m.map!),
        ...boards,
        glass,
        texture,
        front,
        ...parts.map((p) => p.material),
      ])
        resource.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
