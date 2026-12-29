// Orthographic product photography for the five interactive case studies.
// All dimensions are in poster pixels, with the origin at the centre.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const pi = Math.PI
const metal = (color, roughness = 0.24, metalness = 0.8) =>
  new T.MeshStandardMaterial({ color, roughness, metalness })
const chrome = metal(0xe4e5e9, 0.18)
const black = metal(0x17191f, 0.43, 0.18)
const gold = metal(0xffbb39, 0.24, 0.63)

function sheet(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'))
  return c
}
function ink(w, h, draw) {
  const map = new T.CanvasTexture(sheet(w, h, draw))
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return new T.MeshStandardMaterial({ map, transparent: true, roughness: 0.48 })
}
function add(parent, obj, x, y, z) {
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}
function mesh(g, geo, mat, ...xyz) {
  return add(g, new T.Mesh(geo, mat), ...xyz)
}
function box(g, mat, w, h, d, r, ...xyz) {
  return mesh(g, new RoundedBoxGeometry(w, h, d, 5, r), mat, ...xyz)
}
function print(g, w, h, draw, ...xyz) {
  return mesh(
    g,
    new T.PlaneGeometry(w, h),
    ink(w * 2, h * 2, (c) => {
      c.scale(2, 2)
      draw(c)
    }),
    ...xyz,
  )
}
function ring(g, m, r, t, ...xyz) {
  return mesh(g, new T.TorusGeometry(r, t, 20, 128), m, ...xyz)
}
function disc(g, m, r, d, ...xyz) {
  const disk = mesh(g, new T.CylinderGeometry(r, r, d, 128), m, ...xyz)
  disk.rotation.x = pi / 2
  return disk
}
function gradient(c, w, h, colors) {
  const grad = c.createLinearGradient(0, 0, w, h)
  colors.forEach((color, i) => grad.addColorStop(i / (colors.length - 1), color))
  c.fillStyle = grad
  c.fillRect(0, 0, w, h)
}
function ticket(root, logo, ace) {
  const g = add(root, new T.Group(), ace ? 164 : -33, 0, 0)
  g.rotation.set(-0.13, ace ? -0.19 : 0.22, ace ? -0.21 : 0.13)
  const paper = ink(800, 1200, (c) => {
    c.scale(2, 2)
    gradient(c, 400, 600, ['#fffef7', '#e2ded1', '#fffdf6', '#fffefc'])
    c.globalCompositeOperation = 'destination-out'
    for (let x = 0; x <= 400; x += 20) {
      c.beginPath()
      c.moveTo(x, 0)
      c.lineTo(x + 10, 10)
      c.lineTo(x + 20, 0)
      c.moveTo(x, 600)
      c.lineTo(x + 10, 590)
      c.lineTo(x + 20, 600)
      c.fill()
    }
    c.globalCompositeOperation = 'source-over'
    c.fillStyle = '#15141b'
    c.textAlign = 'center'
    if (ace) c.drawImage(logo, 160, 29, 80, 91)
    else c.drawImage(logo, 165, 36, 70, 70)
    c.font = 'bold 34px monospace'
    c.fillText(ace ? 'ACE LOUNGE' : 'DIVVY', 200, 158)
    c.font = '20px monospace'
    c.fillText(ace ? 'TABLE 08    /    #014' : 'WEEKEND TRIP    /    03', 200, 199)
    c.font = '22px monospace'
    const items = ace
      ? ['2   Cappuccino', '1   Focaccia', '1   Lemon tart']
      : ['Stay', 'Dinner', 'Taxi']
    const prices = ace ? ['7.00', '9.50', '4.50'] : ['90.00', '48.00', '18.00']
    for (let i = 0; i < 3; i++) {
      c.textAlign = 'left'
      c.fillText(items[i], 33, 274 + i * 42)
      c.textAlign = 'right'
      c.fillText(prices[i], 367, 274 + i * 42)
    }
    c.setLineDash([6, 5])
    c.strokeStyle = '#222'
    for (const y of [228, 389]) {
      c.beginPath()
      c.moveTo(32, y)
      c.lineTo(368, y)
      c.stroke()
    }
    c.font = 'bold 34px monospace'
    c.fillText(ace ? '€21.00' : '$156.00', 367, 447)
    c.textAlign = 'left'
    c.fillText('TOTAL', 33, 447)
    if (ace) {
      for (let x = 51; x < 350; x += 5) c.fillRect(x, 488, 1 + Math.abs(Math.sin(x * 27)) * 3.8, 56)
    } else {
      c.fillStyle = '#ffbe11'
      c.fillRect(32, 478, 336, 71)
      c.fillStyle = 'black'
      c.font = 'bold 26px monospace'
      c.fillText('3 × $52.00', 122, 522)
    }
  })
  const geo = new T.PlaneGeometry(400, 600, 12, 120)
  const v = geo.attributes.position
  for (let i = 0; i < v.count; i++) {
    const y = v.getY(i)
    v.setZ(i, Math.sin(0.016 * y) * 17 + Math.pow(y / 300, 6) * 70)
  }
  geo.computeVertexNormals()
  mesh(g, geo, paper, 0, 0, 0)
}

function coffee(root, logo) {
  ticket(root, logo, true)
  const g = add(root, new T.Group(), -209, -21, 115)
  g.rotation.set(0.37, -0.19, 0.47)
  const porcelain = metal(0xf3ebdf, 0.25, 0.07)
  disc(g, porcelain, 210, 12, 0, 0, 0)
  ring(g, porcelain, 201, 11, 0, 0, 4)
  ring(g, metal(0xcfbfa8), 189, 2, 0, 0, 11)
  const profile = [
    [0, 6],
    [86, 6],
    [106, 17],
    [122, 42],
    [135, 92],
    [140, 127],
    [133, 133],
    [123, 125],
    [120, 90],
    [0, 90],
  ]
  mesh(
    g,
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      144,
    ),
    porcelain,
    0,
    0,
    0,
  ).rotation.x = pi / 2
  ring(g, porcelain, 46, 16, -143, 0, 88).rotation.x = pi / 2
  ring(g, porcelain, 136, 6, 0, 0, 127)
  const surface = ink(800, 800, (c) => {
    c.translate(400, 400)
    const grad = c.createRadialGradient(0, 0, 0, 0, 0, 400)
    ;['#edb573', '#ae4a0f', '#a44407', '#d58433', '#743209'].forEach((col, i) =>
      grad.addColorStop([0, 0.69, 0.88, 0.97, 1][i], col),
    )
    c.fillStyle = grad
    c.fillRect(-400, -400, 800, 800)
    c.rotate(-0.43)
    c.fillStyle = '#fff7e2'
    for (let i = 0; i < 6; i++) {
      const w = 260 - 27 * i,
        y = 220 - 58 * i
      for (const s of [-1, 1]) {
        c.scale(s, 1)
        c.beginPath()
        c.moveTo(0, y)
        c.bezierCurveTo(w * 0.92, y - 25, w * 1.24, y - 211, w * 0.87, y - 244)
        c.bezierCurveTo(w * 0.72, y - 239, w * 0.87, y - 101, 0, y - 18)
        c.fill()
        c.scale(s, 1)
      }
    }
    c.beginPath()
    c.moveTo(0, -195)
    c.bezierCurveTo(-85, -320, -214, -166, 0, -51)
    c.bezierCurveTo(214, -166, 85, -320, 0, -195)
    c.fill()
    c.beginPath()
    c.moveTo(-20, -120)
    c.lineTo(0, 293)
    c.lineTo(17, -120)
    c.fill()
    for (let i = 0; i < 3200; i++) {
      const angle = i * 456.36,
        rad = 382 - 40 * Math.sin(i) ** 8
      c.fillStyle = i % 3 ? '#ffeecc80' : '#6d250990'
      c.beginPath()
      c.arc(Math.cos(angle) * rad, Math.sin(angle) * rad, 1 + (i % 5), 0, 2 * pi)
      c.fill()
    }
  })
  mesh(g, new T.CircleGeometry(132, 144), surface, 0, 0, 124)
}

function split(root, logo) {
  ticket(root, logo, false)
  for (const [x, y, z, angle, size] of [
    [-315, 105, 22, -0.15, 95],
    [241, 176, 26, -0.95, 114],
    [302, -137, 139, 0.55, 132],
  ]) {
    const coin = add(root, new T.Group(), x, y, z)
    coin.rotation.set(0.44, angle, -0.23 + angle * 0.22)
    coin.scale.setScalar(size / 120)
    disc(coin, gold, 116, 29, 0, 0, 0)
    ring(coin, gold, 112, 6, 0, 0, 13)
    ring(coin, gold, 112, 6, 0, 0, -13)
    ring(coin, gold, 96, 1.3, 0, 0, 15)
    for (let i = 0; i < 112; i++) {
      const a = (i / 112) * 2 * pi
      mesh(
        coin,
        new T.CylinderGeometry(2, 2, 24, 7),
        gold,
        116 * Math.sin(a),
        116 * Math.cos(a),
        0,
      ).rotation.x = pi / 2
    }
    print(
      coin,
      124,
      124,
      (c) => {
        c.drawImage(logo, 0, 0, 124, 124)
        c.globalCompositeOperation = 'source-in'
        c.fillStyle = '#693100'
        c.fillRect(0, 0, 124, 124)
      },
      0,
      0,
      15.2,
    )
  }
}
function cards(root, logo) {
  for (const i of [1, 0]) {
    const card = add(root, new T.Group(), i ? 75 : -67, i ? 79 : -71, i ? -135 : 80)
    card.rotation.set(-0.34, i ? 0.44 : 0.36, i ? -0.19 : 0.22)
    const shape = new T.Shape()
    shape.moveTo(-272, -190)
    shape.lineTo(272, -190)
    shape.quadraticCurveTo(300, -190, 300, -162)
    shape.lineTo(300, 162)
    shape.quadraticCurveTo(300, 190, 272, 190)
    shape.lineTo(-272, 190)
    shape.quadraticCurveTo(-300, 190, -300, 162)
    shape.lineTo(-300, -162)
    shape.quadraticCurveTo(-300, -190, -272, -190)
    mesh(
      card,
      new T.ExtrudeGeometry(shape, { depth: 6, bevelSize: 2, bevelThickness: 2, bevelSegments: 6 }),
      chrome,
      0,
      0,
      -6,
    )
    const face = new T.ShapeGeometry(shape)
    const uv = face.attributes.uv
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) / 600 + 0.5, uv.getY(k) / 380 + 0.5)
    const finish = ink(1800, 1140, (c) => {
      c.scale(3, 3)
      gradient(
        c,
        600,
        380,
        i
          ? ['#16373b', '#3897aa', '#6dfbbd', '#5cbcaf']
          : ['#202328', '#071014', '#162d2c', '#08171b'],
      )
      for (let k = 0; k < 170; k++) {
        c.strokeStyle = i ? '#00000026' : k < 93 ? '#48ffba69' : '#acfff930'
        c.lineWidth = 1.05
        c.beginPath()
        c.moveTo(200 + k * 2, 406)
        c.bezierCurveTo(285 + k * 2, 30 + k * 2, 480 + k * 0.7, 145 + k * 1.3, 658, -80 + k * 1.28)
        c.stroke()
      }
      c.drawImage(logo, 494, 34, 69, 76)
      c.fillStyle = '#fff'
      c.font = 'bold 43px Arial'
      c.fillText('FUSE', 38, 73)
      c.font = '21px monospace'
      c.fillText('••••  ••••  ••••  2048', 40, 330)
      c.font = 'bold 21px Arial'
      c.fillText('DEBIT', 495, 330)
      for (let r = 9; r < 35; r += 8) {
        c.strokeStyle = 'white'
        c.lineWidth = 3.5
        c.beginPath()
        c.arc(138, 186, r, -0.72, 0.72)
        c.stroke()
      }
    })
    mesh(card, face, finish, 0, 0, 2.2)
    box(card, gold, 78, 59, 3, 1, -217, 4, 3)
    print(
      card,
      78,
      59,
      (c) => {
        gradient(c, 78, 59, ['#c39244', '#fff2bc', '#b47a2c'])
        c.strokeStyle = '#775821'
        c.lineWidth = 1.6
        c.stroke(
          new Path2D(
            'M0 15H24V44H0 M0 30H24 M9 0L24 15H54L69 0 M78 15H54V44H78 M54 30H78 M9 59L24 44H54L69 59',
          ),
        )
      },
      -217,
      4,
      5,
    )
  }
}
// Wave's sample story pairs an interview with the museum's revised bulletin.
function news(root) {
  const paper = add(root, new T.Group(), -16, 12, 0)
  paper.rotation.set(-0.19, 0.24, 0.12)
  for (let i = 7; i >= 0; i--) {
    const page = box(paper, metal(i % 2 ? 0xd6d2c7 : 0xfff9ed, 1, 0), 596, 610, 3, 1, i, -i, -i * 3)
    page.rotation.z = -i * 0.009
  }
  print(paper, 596, 610, (c) => {
    c.fillStyle = '#fbf8ef'
    c.fillRect(0, 0, 596, 610)
    c.fillStyle = '#121622'
    c.font = 'bold 25px monospace'
    c.fillText('CITY NEWS', 32, 54)
    c.textAlign = 'right'
    c.fillText('CULTURE', 564, 54)
    c.textAlign = 'left'
    for (const y of [69, 77, 275]) c.fillRect(32, y, 532, y === 69 ? 4 : 2)
    c.font = 'bold 76px Georgia'
    c.letterSpacing = '-3px'
    c.fillText('Museum opens', 28, 165, 538)
    c.fillText('on Friday', 28, 244)
    // Engraved museum façade.
    c.fill(new Path2D('M48 375 L298 296 L548 375 Z'))
    c.fillStyle = '#fbf8ef'
    c.fill(new Path2D('M100 367 L298 306 L496 367 Z'))
    c.fillStyle = '#121622'
    for (let i = 0; i < 6; i++) {
      const x = 88 + i * 78
      c.fillRect(x, 398, 30, 130)
      for (let k = 0; k < 3; k++) c.fillRect(x + 33 + k * 4, 398, 2, 130)
      for (const y of [392, 526]) c.fillRect(x - 7, y, 52, 9)
    }
    for (const y of [380, 539, 550, 561]) c.fillRect(64, y, 468, 6)
    c.strokeStyle = '#254bff'
    c.lineWidth = 12
    c.stroke(new Path2D('M114 238 Q215 191 366 196 M143 226 L343 217'))
  }, 0, 0, 2)
  const correction = print(root, 396, 142, (c) => {
    c.fillStyle = '#153fe0'
    c.fillRect(0, 0, 396, 142)
    c.fillStyle = 'white'
    c.font = 'bold 23px monospace'
    c.fillText('REVISED OPENING', 26, 40)
    c.font = 'bold 76px Arial'
    c.fillText('Sunday', 22, 110)
  }, 185, -93, 155)
  correction.rotation.z = -0.12
}
function keys(root) {
  const fob = add(root, new T.Group(), -133, 9, 47)
  fob.rotation.set(-0.37, 0.33, -0.44)
  box(fob, chrome, 282, 492, 94, 47, 0, 0, 0)
  box(fob, black, 256, 468, 94, 47, 0, 0, 4)
  box(fob, chrome, 98, 52, 18, 8, 0, 207, 49)
  box(fob, black, 71, 30, 18, 8, 0, 207, 51)
  for (let i = 0; i < 3; i++) {
    const y = 97 - i * 103
    box(fob, chrome, 208, 99, 19, 9, 0, y, 46)
    box(fob, black, 205, 96, 20, 9, 0, y, 48)
    print(
      fob,
      104,
      75,
      (c) => {
        c.strokeStyle = 'white'
        c.lineWidth = 4
        c.lineCap = 'round'
        c.stroke(
          new Path2D(
            i === 2
              ? 'M17 53V39L30 21H74L87 39V53Z M21 39H83 M27 47H36 M69 47H78 M27 54V59 M77 54V59'
              : i === 1
                ? 'M35 32V59H69V32Z M63 32V22A12 12 0 0 1 87 22V28 M52 42V49'
                : 'M35 32V59H69V32Z M40 32V24A12 12 0 0 1 64 24V32 M52 42V49',
          ),
        )
      },
      0,
      y,
      59,
    )
  }
  const tag = add(root, new T.Group(), 171, -30, -24)
  tag.rotation.set(0.28, -0.4, 0.51)
  box(tag, metal(0x204aff, 0.22, 0.13), 237, 435, 28, 14, 0, 0, 0)
  print(
    tag,
    211,
    377,
    (c) => {
      c.fillStyle = 'white'
      c.textAlign = 'center'
      c.font = 'bold 36px Arial'
      c.fillText('GateCar', 106, 125)
      c.font = 'bold 136px Arial'
      c.fillText('07', 104, 256)
      c.font = '22px monospace'
      c.fillText('TERMINAL  1', 106, 308)
    },
    0,
    0,
    15,
  )
  disc(tag, black, 28, 2, 0, 163, 15)
  ring(tag, chrome, 26, 6, 0, 163, 16)
  ring(root, chrome, 91, 9, 34, 202, 63).rotation.x = 0.74
  ring(root, chrome, 32, 6, 90, 146, 34).rotation.y = 0.8
}
const setups = {
  acelounge: [coffee, '#ffa54a', '#f16b24', '#b32b09'],
  divvy: [split, '#514130', '#28231f', '#100e0b'],
  wave: [news, '#618bff', '#294cea', '#121046'],
  fuse: [cards, '#48ddb2', '#0c8574', '#02212c'],
  gatecar: [keys, '#e1edff', '#93b3fb', '#415eb9'],
}
export async function shoot(slug) {
  const [make, light, base, dark] = setups[slug]
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-540, 540, 450, -450, 1, 4000)
  camera.position.z = 2200
  renderer.setSize(3240, 2700)
  const room = new RoomEnvironment()
  const studio = new T.PMREMGenerator(renderer)
  scene.environment = studio.fromScene(room, 0.015).texture
  scene.environmentIntensity = 0.84
  add(scene, new T.DirectionalLight(0xfff8ef, 0.96), -3, 6, 8)
  add(scene, new T.DirectionalLight(0xd8ebff, 1.13), 4, 3, -4)
  const logo = new Image()
  if (slug !== 'gatecar' && slug !== 'wave') {
    logo.src = '/logos/' + slug + '.webp'
    await logo.decode()
  }
  const product = add(scene, new T.Group(), 0, 0, 0)
  make(product, logo)
  renderer.render(scene, camera)
  const object = renderer.domElement
  const poster = sheet(3200, 1800, (c) => {
    c.scale(2, 2)
    const grad = c.createRadialGradient(393, 118, 10, 492, 235, 1300)
    grad.addColorStop(0, light)
    grad.addColorStop(0.58, base)
    grad.addColorStop(1, dark)
    c.fillStyle = grad
    c.fillRect(0, 0, 1600, 900)
    if (slug === 'wave') {
      for (let x = 0; x < 1600; x += 16) {
        const h = 24 + Math.sin(x * 0.024) ** 2 * 105 + Math.cos(x * 0.011) ** 4 * 170
        c.fillStyle = '#baeaff99'
        c.beginPath()
        c.roundRect(x, 450 - h, 7, h * 2, 4)
        c.fill()
      }
    } else if (slug === 'gatecar') {
      c.save()
      c.translate(800, 450)
      c.rotate(-0.43)
      c.strokeStyle = '#e6f4ff77'
      c.lineWidth = 10
      c.setLineDash([94, 34])
      for (const x of [-552, 540]) {
        c.beginPath()
        c.moveTo(x, -1000)
        c.lineTo(x, 1000)
        c.stroke()
      }
      c.restore()
    } else if (slug === 'fuse') {
      for (let i = 0; i < 48; i++) {
        c.strokeStyle = '#c9fff53b'
        c.lineWidth = 1.4
        c.beginPath()
        c.ellipse(820, 525, 530 + i * 17, 230 + i * 9, -0.53, 0, 2 * pi)
        c.stroke()
      }
    } else if (slug === 'acelounge') {
      c.save()
      c.rotate(-0.26)
      c.fillStyle = '#fff7ee24'
      for (let i = 0; i < 3; i++)
        for (let y = -2; y < 25; y++) if ((i + y) % 2 === 0) c.fillRect(23 + i * 69, y * 69, 69, 69)
      c.restore()
    }
    for (const [x, y, blur, opacity] of [
      [22, 42, 38, 0.36],
      [64, 104, 116, 0.27],
    ]) {
      c.shadowColor = 'rgba(16,6,4,' + opacity + ')'
      c.shadowOffsetX = 2 * x
      c.shadowOffsetY = 2 * y
      c.shadowBlur = blur * 2
      c.drawImage(object, 260, 0, 1080, 900)
    }
    const pixels = c.getImageData(0, 0, 3200, 1800)
    const data = pixels.data
    for (let i = 0; i < data.length; i += 4) {
      const noise = (((((i * 16807) % 2147483647) * 48271) % 2147483647) / 2147483647) * 12 - 6
      data[i] += noise
      data[i + 1] += noise
      data[i + 2] += noise
    }
    c.putImageData(pixels, 0, 0)
  })
  const results = [poster, object].map((c) => c.toDataURL().split(',')[1])
  studio.dispose()
  room.dispose()
  renderer.dispose()
  return results
}
