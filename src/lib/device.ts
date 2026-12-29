import * as THREE from 'three'

export function device(host: HTMLElement, screens: string[], reduced: boolean, onLoss: () => void) {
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
  const metal = new THREE.MeshStandardMaterial({
    color: 0x34383b,
    roughness: 0.27,
    metalness: 0.65,
  })
  stack.add(new THREE.Mesh(slab, metal))
  const loader = new THREE.TextureLoader()
  const textures = screens.map((src) => {
    const texture = loader.load(src, invalidate, undefined, lost)
    texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  })
  const glass = new THREE.PlaneGeometry(2.09, 4.32)
  const front = new THREE.MeshBasicMaterial({
    map: textures[Number(host.dataset.index)],
    transparent: true,
    alphaTest: 0.3,
  })
  const screen = new THREE.Mesh(glass, front)
  screen.position.z = 0.063
  stack.add(screen)
  camera.zoom = 1.44
  let x = 0,
    y = 0,
    frame = 0,
    visible = false,
    disposed = false
  function draw() {
    frame = 0
    if (disposed || !visible) return
    stack.rotation.set(-0.045 + y, -0.115 + x, 0.055)
    renderer.render(scene, camera)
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
  function move(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || reduced) return
    x = (e.offsetX / host.clientWidth - 0.5) * 0.31
    y = (e.offsetY / host.clientHeight - 0.5) * 0.22
    invalidate()
  }
  function reset() {
    x = y = 0
    invalidate()
  }
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerleave', reset)
  return {
    select(i: number) {
      front.map = textures[i]
      invalidate()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', reset)
      for (const resource of [slab, metal, glass, ...textures, front]) resource.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
