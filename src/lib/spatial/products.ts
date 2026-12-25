import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Exhibit, Studio } from './stage'

type Ink = CanvasRenderingContext2D
function texture(size: number, draw: (ctx: Ink) => void) {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = size
  draw(sheet.getContext('2d')!)
  const map = new T.CanvasTexture(sheet)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}
function dumbbell(group: T.Group) {
  const rubber = new T.MeshStandardMaterial({ color: 0x23252b, roughness: 0.48 })
  const black = new T.MeshStandardMaterial({ color: 0x101116, metalness: 0.27, roughness: 0.34 })
  const red = new T.MeshStandardMaterial({ color: 0xeb2127, metalness: 0.16, roughness: 0.32 })
  const steel = new T.MeshStandardMaterial({ color: 0xbec5ce, metalness: 0.41, roughness: 0.27 })
  const grip = texture(512, (c) => {
    c.fillStyle = '#bbbbbf'
    c.fillRect(0, 0, 512, 512)
    c.strokeStyle = '#555458'
    c.lineWidth = 3
    for (let i = -512; i <= 1024; i += 14) {
      c.beginPath()
      c.moveTo(i, 0)
      c.lineTo(i + 512, 512)
      c.moveTo(i, 0)
      c.lineTo(i - 512, 512)
      c.stroke()
    }
  })
  const handle = new T.Mesh(
    new T.CylinderGeometry(0.104, 0.104, 0.96, 64),
    new T.MeshStandardMaterial({
      map: grip,
      bumpMap: grip,
      bumpScale: 0.0018,
      roughness: 0.28,
      metalness: 0.35,
    }),
  )
  handle.rotation.z = Math.PI / 2
  group.add(handle)
  const cap = texture(768, (c) => {
    c.fillStyle = '#191a1e'
    c.fillRect(0, 0, 768, 768)
    c.textAlign = 'center'
    c.translate(384, 384)
    c.strokeStyle = '#494a52'
    c.lineWidth = 4
    for (const r of [369, 352, 335]) {
      c.beginPath()
      c.arc(0, 0, r, 0, Math.PI * 2)
      c.stroke()
    }
    c.fillStyle = 'white'
    c.font = '900 96px Arial'
    c.letterSpacing = '8px'
    c.fillText('RINGS', 0, -153)
    c.font = '900 302px Arial'
    c.letterSpacing = '-18px'
    c.fillText('10', -12, 112)
    c.font = 'bold 80px Arial'
    c.letterSpacing = '7px'
    c.fillStyle = '#fe4642'
    c.fillText('KG', 0, 235)
  })
  for (const side of [-1, 1]) {
    const head = new T.Group()
    head.rotation.y = (side * Math.PI) / 2
    group.add(head)
    const disk = (z: number, r: number, length: number, material: T.Material) => {
      const mesh = new T.Mesh(new T.CylinderGeometry(r, r, length, 88), material)
      mesh.rotation.x = Math.PI / 2
      mesh.position.z = z
      head.add(mesh)
    }
    const band = (z: number, r: number, t: number, material: T.Material) => {
      const m = new T.Mesh(new T.TorusGeometry(r, t, 14, 92), material)
      m.position.z = z
      head.add(m)
    }
    disk(0.408, 0.13, 0.14, steel)
    band(0.361, 0.127, 0.013, black)
    band(0.421, 0.136, 0.021, red)
    disk(0.488, 0.207, 0.13, steel)
    disk(0.589, 0.464, 0.161, rubber)
    band(0.55, 0.447, 0.041, rubber)
    band(0.645, 0.455, 0.027, black)
    disk(0.69, 0.481, 0.071, red)
    band(0.676, 0.467, 0.018, red)
    band(0.705, 0.467, 0.018, red)
    disk(0.803, 0.485, 0.153, rubber)
    band(0.756, 0.465, 0.038, rubber)
    band(0.86, 0.456, 0.034, rubber)
    disk(0.879, 0.42, 0.045, black)
    band(0.897, 0.392, 0.024, red)
    const label = new T.Mesh(new T.CircleGeometry(0.367, 90), new T.MeshBasicMaterial({ map: cap }))
    label.position.z = 0.904
    label.rotation.z = 0.87
    head.add(label)
  }
  return [cap, grip]
}
function parcel(group: T.Group) {
  const stock = texture(768, (c) => {
    c.fillStyle = '#c48d55'
    c.fillRect(0, 0, 768, 768)
    let seed = 127
    function unit() {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    for (let j = 0; j < 80000; j++) {
      c.fillStyle = j % 2 ? '#864b2328' : '#fff6ce2b'
      c.fillRect(unit() * 768, unit() * 768, 1 + unit() * 3, 2)
    }
    for (let j = 0; j < 768; j += 7) {
      c.fillStyle = '#4f21070b'
      c.fillRect(j, 0, 2, 768)
    }
  })
  const box = new T.Mesh(
    new RoundedBoxGeometry(1.38, 1.22, 1.26, 5, 0.038),
    new T.MeshStandardMaterial({ map: stock, roughness: 0.95, bumpMap: stock, bumpScale: 0.0025 }),
  )
  group.add(box)
  const tape = new T.Mesh(
    new RoundedBoxGeometry(0.338, 1.232, 1.269, 4, 0.028),
    new T.MeshStandardMaterial({ color: 0x154ff1, roughness: 0.28 }),
  )
  tape.position.x = 0.25
  group.add(tape)
  const print = texture(768, (c) => {
    c.fillStyle = '#161c28'
    c.font = 'bold 184px Arial'
    c.letterSpacing = '-12px'
    c.fillText('two.', 48, 670)
    c.fillStyle = '#ffffff'
    c.fillRect(54, 58, 306, 330)
    c.fillStyle = '#1b1b1e'
    c.font = 'bold 42px Arial'
    c.letterSpacing = '0px'
    c.fillText('→    0261', 72, 120)
    c.fillRect(72, 141, 268, 4)
    for (let x = 69; x < 338; x += 8) c.fillRect(x, 187, 1 + ((x * 13) % 7), 132)
    c.font = '19px monospace'
    c.fillText('ORDER  00394502', 73, 351)
    c.save()
    c.translate(530, 382)
    c.rotate(-Math.PI / 2)
    c.fillStyle = '#fff'
    c.font = 'bold 88px Arial'
    c.letterSpacing = '3px'
    c.fillText('CONNECT', -232, 28)
    for (const x of [-316, 269, 308]) {
      c.beginPath()
      c.moveTo(x, -46)
      c.lineTo(x + 28, 0)
      c.lineTo(x, 46)
      c.strokeStyle = '#fafaff'
      c.lineWidth = 16
      c.stroke()
    }
    c.restore()
  })
  const side = texture(512, (c) => {
    c.fillStyle = '#563319'
    c.fillRect(52, 413, 136, 9)
    for (const x of [88, 152]) {
      c.fillRect(x - 7, 335, 14, 67)
      c.beginPath()
      c.moveTo(x, 298)
      c.lineTo(x + 27, 341)
      c.lineTo(x - 27, 341)
      c.fill()
    }
    for (let x = 265; x < 466; x += 8) c.fillRect(x, 349, 2 + ((x * 19) % 6), 72)
    c.font = 'bold 52px monospace'
    c.fillText('02 / 02', 44, 105)
  })
  const seal = texture(512, (c) => {
    c.fillStyle = '#17273e'
    c.fillRect(0, 253, 512, 4)
    c.fillStyle = '#1857f9'
    c.fillRect(285, 0, 128, 512)
    c.fillStyle = 'white'
    c.save()
    c.translate(338, 236)
    c.rotate(Math.PI / 2)
    c.font = 'bold 69px Arial'
    c.letterSpacing = '-4px'
    for (let j = -1; j < 2; j++) c.fillText('two.', j * 191 - 69, 12)
    c.restore()
  })
  const labels = [print, side, seal]
  labels.forEach((map, i) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(i === 1 ? 1.26 : 1.38, i === 2 ? 1.26 : 1.22),
      new T.MeshBasicMaterial({ map, alphaTest: 0.5 }),
    )
    if (i === 0) m.position.z = 0.636
    if (i === 1) {
      m.rotation.y = Math.PI / 2
      m.position.x = 0.691
    }
    if (i === 2) {
      m.rotation.x = -Math.PI / 2
      m.position.y = 0.618
    }
    group.add(m)
  })
  return [stock, ...labels]
}
export function product(rings: boolean) {
  return ({ scene, canvas, paint }: Studio): Exhibit => {
    const model = new T.Group()
    const assets = rings ? dumbbell(model) : parcel(model)
    const key = new T.DirectionalLight(0xfffaf7, 2.52)
    key.position.set(-4, 6, 3)
    const strip = new T.DirectionalLight(0xd0dfff, 3.8)
    strip.position.set(1, 4, -3)
    const rim = new T.DirectionalLight(0xffeee0, 1.25)
    rim.position.set(4, -2, 2)
    scene.add(model, key, strip, rim, new T.HemisphereLight(0xfffcf8, 0x6a7284, 1.12))
    const host = canvas.parentElement!
    let x = 0,
      y = 0,
      aimX = 0,
      aimY = 0
    function move(e: PointerEvent) {
      const b = canvas.getBoundingClientRect()
      aimX = (e.clientX - b.left) / b.width - 0.5
      aimY = (e.clientY - b.top) / b.height - 0.5
      paint()
    }
    function stop() {
      aimX = aimY = 0
      paint()
    }
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', stop)
    return {
      update() {},
      frame(ratio, dt) {
        const blend = 1 - Math.exp(-dt * 12)
        x += (aimX - x) * blend
        y += (aimY - y) * blend
        if (rings) model.rotation.set(-0.22 + 0.33 * y, -0.61 + 0.62 * x, -0.63 + 0.32 * y, 'ZXY')
        else model.rotation.set(0.416 + 0.41 * y, -0.59 + 0.69 * x, 0.045, 'ZXY')
        model.scale.setScalar(Math.min(rings ? 0.98 : 0.89, ratio * 0.94))
        return Math.abs(x - aimX) + Math.abs(y - aimY) > 0.001
      },
      dispose() {
        host.removeEventListener('pointermove', move)
        host.removeEventListener('pointerleave', stop)
        assets.forEach((t) => t.dispose())
      },
    }
  }
}
