import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Exhibit, Studio } from './stage'

function surface(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const sheet = document.createElement('canvas')
  sheet.width = width
  sheet.height = height
  draw(sheet.getContext('2d')!)
  const texture = new T.CanvasTexture(sheet)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function streets(c: CanvasRenderingContext2D) {
  c.fillStyle = '#efe4cf'
  c.fillRect(0, 0, 1000, 700)
  c.fillStyle = '#b9cc9b'
  c.fillRect(129, 89, 255, 170)
  c.fillRect(632, 503, 295, 122)
  c.lineWidth = 17
  c.strokeStyle = '#fff'
  c.save()
  c.translate(300, 0)
  c.rotate(-0.27)
  for (let i = -6; i < 13; i++) {
    c.strokeRect(i * 122, -300, 122, 1400)
    c.strokeRect(-500, i * 101, 1700, 101)
  }
  c.restore()
  c.beginPath()
  c.moveTo(-14, 482)
  c.bezierCurveTo(420, 589, 530, 2, 1127, 198)
  c.lineWidth = 83
  c.strokeStyle = '#7bbcdc'
  c.stroke()
  c.beginPath()
  c.moveTo(50, -34)
  c.lineTo(289, 406)
  c.lineTo(429, 479)
  c.lineTo(570, 700)
  c.moveTo(730, -5)
  c.lineTo(510, 611)
  c.lineWidth = 25
  c.strokeStyle = '#e2b464'
  c.stroke()
  c.beginPath()
  c.moveTo(105, 590)
  c.lineTo(107, 454)
  c.lineTo(465, 359)
  c.lineTo(483, 415)
  c.strokeStyle = '#7a47c3'
  c.lineWidth = 20
  c.setLineDash([17, 11])
  c.stroke()
}
function wallet(c: CanvasRenderingContext2D) {
  c.beginPath()
  c.roundRect(0, 0, 840, 528, 45)
  c.clip()
  const g = c.createLinearGradient(0, 0, 820, 460)
  g.addColorStop(0, '#ae86ff')
  g.addColorStop(0.38, '#864cef')
  g.addColorStop(1, '#37126e')
  c.fillStyle = g
  c.fillRect(0, 0, 840, 528)
  c.strokeStyle = '#ffffff63'
  c.lineWidth = 2
  for (let j = 0; j < 20; j++) {
    c.beginPath()
    c.ellipse(652, 378, 164 + j * 11, 91 + j * 11, -0.74, 0, Math.PI * 2)
    c.stroke()
  }
  c.fillStyle = '#fff'
  c.font = 'bold 124px Arial'
  c.letterSpacing = '-6px'
  c.fillText('Offerly', 56, 156)
  c.beginPath()
  c.roundRect(68, 243, 156, 117, 18)
  c.fillStyle = '#f9d597'
  c.fill()
  c.strokeStyle = '#a27835'
  c.lineWidth = 6
  c.stroke()
  c.beginPath()
  c.roundRect(111, 266, 72, 76, 15)
  c.stroke()
  for (let i = 0; i < 3; i++) {
    c.fillStyle = '#a27835'
    c.fillRect(68, 270 + i * 28, 42, 6)
    c.fillRect(183, 270 + i * 28, 42, 6)
  }
  c.fillStyle = '#fff'
  c.font = 'bold 218px Arial'
  c.fillText('%', 588, 451)
}

export function offer({ scene, canvas, paint }: Studio): Exhibit {
  const model = new T.Group()
  const key = new T.DirectionalLight(0xfffdfa, 2.4)
  key.position.set(-2, 4, 4)
  const rim = new T.DirectionalLight(0xffdcca, 3)
  rim.position.set(3, 4, -3)
  scene.add(model, key, rim, new T.HemisphereLight(0xffffff, 0x9483ba, 1.56))
  const map = surface(1000, 700, streets)
  const folded = new T.Group()
  model.add(folded)
  const stock = new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.72 })
  const base = new T.PlaneGeometry(1.74, 1.24, 4, 1).toNonIndexed()
  const pos = base.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const crease = Math.round(pos.getX(i) / 0.435)
    pos.setZ(i, Math.abs(crease) % 2 ? 0.147 : -0.03)
  }
  base.computeVertexNormals()
  folded.add(new T.Mesh(base, stock))
  folded.rotation.set(-1.07, 0.03, -0.08)
  folded.position.y = -0.43

  const pin = new T.Group()
  const place = new T.Shape()
  place.moveTo(0, -0.55)
  place.bezierCurveTo(-0.12, -0.38, -0.398, -0.084, -0.398, 0.142)
  place.absarc(0, 0.142, 0.398, Math.PI, 0, true)
  place.bezierCurveTo(0.398, -0.084, 0.12, -0.38, 0, -0.55)
  const hole = new T.Path()
  hole.absarc(0, 0.142, 0.203, 0, Math.PI * 2, false)
  place.holes.push(hole)
  const resin = new T.MeshPhysicalMaterial({ color: 0xf72546, clearcoat: 1, roughness: 0.16 })
  const marker = new T.Mesh(
    new T.ExtrudeGeometry(place, {
      depth: 0.13,
      bevelSize: 0.034,
      bevelThickness: 0.028,
      bevelSegments: 6,
      curveSegments: 56,
    }),
    resin,
  )
  pin.add(marker)
  model.add(pin)
  pin.position.set(-0.295, 0.362, 0.19)

  const card = new T.Group()
  model.add(card)
  const plastic = new T.Mesh(
    new RoundedBoxGeometry(1.09, 0.684, 0.057, 4, 0.028),
    new T.MeshStandardMaterial({ color: 0x855bd4 }),
  )
  const art = surface(840, 528, wallet)
  const print = new T.Mesh(
    new T.PlaneGeometry(1.09, 0.684),
    new T.MeshBasicMaterial({ map: art, transparent: true }),
  )
  print.position.z = 0.029
  card.add(plastic, print)
  card.position.set(0.387, -0.212, 0.55)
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
    frame(aspect, dt) {
      const blend = 1 - Math.exp(-dt * 12)
      x += (aimX - x) * blend
      y += (aimY - y) * blend
      model.scale.setScalar(Math.min(aspect * 0.85, 0.953))
      model.position.x = -0.043
      model.rotation.set(0.02 + y * 0.15, x * 0.36, 0.02)
      pin.rotation.set(0.02, -0.31 + x * 0.8, 0.11)
      pin.position.y = 0.36 + Math.abs(x) * 0.115
      card.rotation.set(0.08, -0.24 + x * 0.24, 0.19 - y * 0.21)
      return Math.abs(x - aimX) + Math.abs(y - aimY) > 0.001
    },
    dispose() {
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', stop)
      map.dispose()
      art.dispose()
    },
  }
}
