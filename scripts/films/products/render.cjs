// Render: node scripts/films/products/render.cjs render [rings|head2toes|offerly]
const { createCanvas, loadImage } = require('@napi-rs/canvas')
const fs = require('node:fs'),
  sharp = require('sharp'),
  { spawn } = require('node:child_process'),
  { once } = require('node:events')
const master = process.argv[2] === 'master'
const W = master ? 3840 : 1920,
  H = master ? 2160 : 1080,
  FPS = 48,
  TAU = Math.PI * 2
const screens = {
  rings: ['gyms', 'book', 'membership'],
  'rings-crm': ['mix', 'peaks', 'pnl'],
  'two-connect': ['reporting', 'diagnostics', 'languages'],
  'ee-institution': ['calendar', 'queue', 'progress'],
  head2toes: ['beauty', 'storefront', 'selection'],
  offerly: ['brands', 'nearby', 'cards'],
}
const colors = {
  rings: ['#100709', '#ff3936', '#ff8271'],
  'rings-crm': ['#10090c', '#ff423e', '#ffad8b'],
  'two-connect': ['#081249', '#4d61ff', '#a2e3ff'],
  'ee-institution': ['#051925', '#127796', '#ffbe29'],
  head2toes: ['#f9dfdc', '#a4455d', '#fff3de'],
  offerly: ['#180b38', '#843ffa', '#d5acff'],
}
const clamp = (v) => Math.max(0, Math.min(1, v))
const ease = (v) => 1 - (1 - clamp(v)) ** 4
const smooth = (v) => ((v = clamp(v)), v * v * (3 - 2 * v))
const mix = (a, b, t) => a + (b - a) * t
const C = createCanvas(W, H),
  c = C.getContext('2d'),
  img = {}
let project, base, accent, light, back, t, j, ink, paper
function draw(fn) {
  c.save()
  fn()
  c.restore()
}
function path(x, y, w, h, r = 0) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
}
function box(x, y, w, h, r, color) {
  path(x, y, w, h, r)
  c.fillStyle = color
  c.fill()
}
function arc(x, y, r, width, col, p = 1, start = -Math.PI / 2) {
  c.beginPath()
  c.arc(x, y, r, start, start + TAU * p)
  c.strokeStyle = col
  c.lineWidth = width
  c.stroke()
}
function line(x, y, endX, endY, width, col) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(endX, endY)
  c.strokeStyle = col
  c.lineWidth = width
  c.stroke()
}
function dot(x, y, r, col) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fillStyle = col
  c.fill()
}
function txt(
  s,
  x,
  y,
  size,
  color = ink,
  weight = 600,
  tracking = -0.052,
  align = 'left',
  font = 'Helvetica Neue',
) {
  c.font = weight + ' ' + size + 'px "' + font + '"'
  c.letterSpacing = size * tracking + 'px'
  c.fillStyle = color
  c.textAlign = align
  c.fillText(s, x, y)
}
function rise(at, fn, dx = 0, dy = 55, dur = 0.74) {
  let p = ease((t - at) / dur)
  if (p > 0)
    draw(() => {
      c.globalAlpha *= smooth((t - at) / (0.56 * dur))
      c.translate(dx * (1 - p), dy * (1 - p))
      fn(p)
    })
}
function head(s, x, y, size, at = 0, color = ink, weight = 600) {
  rise(at, (p) => txt(s, x, y, size, color, weight, -0.06 + 0.018 * (1 - p)), 0, 65)
}
function label(s, x, y, at = 0, color = ink) {
  rise(at, () => txt(s, x, y, 22, color, 500, 0.07, 'left', 'Menlo'), -26, 0)
}
function plate(id, x, y, w, r = 12, pad = 0, color = '#fff', after) {
  const image = img[id],
    h = (image.height * w) / image.width
  if (x - pad < 4 || x + w + pad > 1596 || y - pad < 4 || y + h + pad > 896)
    throw Error('Unsafe layout ' + id + ' ' + [x, y, w, h])
  if (pad) box(x - pad, y - pad, w + pad * 2, h + pad * 2, r + pad, color)
  draw(() => {
    path(x, y, w, h, r)
    c.clip()
    c.drawImage(image, x, y, w, h)
    if (after) {
      c.translate(x, y)
      after(w, h)
    }
  })
}
function enter(id, x, y, w, at = 0, r = 12, pad = 0, col = '#fff', after) {
  rise(at, () => plate(id, x, y, w, r, pad, col, after), 0, 44)
}
function pulse(x, y, at, col = '#fff', radius = 52) {
  let k = clamp((t - at) / 0.75)
  if (k > 0 && k < 1)
    draw(() => {
      c.globalAlpha *= Math.sin(k * Math.PI) ** 0.65
      arc(x, y, mix(9, radius, ease(k)), 3.5 * (1 - k) + 1, col)
      dot(x, y, 10 * (1 - k), col)
    })
}
function gradient(x, y, x1, y1, stops) {
  const g = c.createLinearGradient(x, y, x1, y1)
  stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v))
  return g
}
// A different cut of fluted glass for each film. Bake once, retaining the fine specular edges.
function surface() {
  const a = createCanvas(W, H),
    ctx = a.getContext('2d'),
    bits = ctx.createImageData(W, H),
    d = bits.data
  const rgb = (s) => s.match(/[a-f0-9]{2}/gi).map((v) => parseInt(v, 16)),
    dark = rgb(base),
    hot = rgb(accent),
    white = rgb(light)
  let seed = 105
  for (let v = 0, i = 0; v < H; v++)
    for (let u = 0; u < W; u++) {
      const x = u / W,
        y = v / H,
        dx = x - 0.78,
        dy = (y - 0.42) * 0.65,
        r = Math.hypot(dx, dy),
        theta = Math.atan2(dy, dx)
      let f = r + 0.045 * Math.sin(3 * theta + 0.6) * r
      if (project === 'rings-crm') f = x * 0.42 - y * 0.85 + 0.16 * Math.cos(4 * x)
      if (project === 'two-connect') f = 0.8 * y + 0.36 * x + 0.25 * Math.sin(3.3 * x + 0.7)
      if (project === 'ee-institution') f = Math.hypot(x - 0.86, (y - 0.95) * 0.62)
      if (project === 'head2toes') f = 0.7 * x + 0.43 * y + 0.15 * Math.sin(4 * y - 2 * x)
      if (project === 'offerly') f = r + 0.22 * r * Math.sin(2 * theta + 0.3)
      let p = f * (paper ? 7 : project === 'ee-institution' ? 41 : 16)
      p -= Math.floor(p)
      const rim = Math.exp(-18 * p),
        broad = 0.5 + 0.5 * Math.cos(f * 13 - 2.6),
        shine = (0.5 + 0.5 * Math.cos(f * 21 + 1.6)) ** 4
      let lum = (0.08 + 0.7 * broad) * (0.16 + 0.48 * p * p + 0.42 * rim) + 0.13 * Math.exp(-4 * r)
      let glint = shine * (0.22 * rim + 0.04 * p ** 9)
      if (paper) {
        lum *= 0.42
        glint += 0.4 * (1 - p) ** 2
      }
      const grain = ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5) * 4
      for (let k = 0; k < 3; k++) d[i++] = mix(mix(dark[k], hot[k], lum), white[k], glint) + grain
      d[i++] = 255
    }
  ctx.putImageData(bits, 0, 0)
  return a
}
function gleam(at, x, y, w, h, r, strength = 0.12) {
  let v = smooth((t - at) / 1.44)
  if (v > 0 && v < 1)
    draw(() => {
      path(x, y, w, h, r)
      c.clip()
      const u = x - 500 + v * (w + 800)
      c.globalAlpha = strength
      box(
        x,
        y,
        w,
        h,
        0,
        gradient(u, y, u + 295, y + 92, ['#ffffff00', '#ffffff21', '#ffffffda', '#ffffff00']),
      )
    })
}
function backdrop() {
  c.drawImage(back, 0, 0, 1600, 900)
  const g = c.createLinearGradient(0, 0, 1380, 0)
  g.addColorStop(0, base + 'd0')
  g.addColorStop(0.67, base + '35')
  g.addColorStop(1, base + '00')
  box(0, 0, 1600, 900, 0, g)
}
function orbit(x, y, r, col, speed = 1) {
  draw(() => {
    c.translate(x, y)
    c.rotate((t + 0.5) * speed * 0.18)
    for (let i = 0; i < 96; i++) {
      c.rotate(TAU / 96)
      line(0, r, 0, r + (i % 8 === 0 ? 18 : 6), i % 8 === 0 ? 2 : 1.5, col + '85')
    }
    arc(0, 0, r - 10, 2, col + '38')
    arc(0, 0, r - 10, 3, col, 0.145)
    dot(0, 10 - r, 6, col)
  })
}
function percent(x, y, r, p, col, caption, at) {
  let u = ease((t - at) / 1.9)
  rise(0.03, () => {
    arc(x, y, r, 14, '#ffffff28')
    c.lineCap = 'round'
    arc(x, y, r, 14, col, u * p)
    dot(x + Math.sin(u * p * TAU) * r, y - Math.cos(u * p * TAU) * r, 11, '#fff')
    txt(Math.round(p * u * 100) + '%', x, y + 24, r * 0.54, ink, 600, -0.06, 'center')
    txt(caption, x, y + 78, 29, ink, 400, -0.02, 'center')
  })
  orbit(x, y, r + 32, col)
}
function rings() {
  if (j === 0) {
    orbit(1160, 450, 368, '#ffb196')
    head('Rings', 100, 414, 232)
    label('RIYADH   /   GYM DISCOVERY', 114, 211, 0.08, '#ffaf9f')
    ;['body', 'cross', 'boxing'].forEach((id, i) =>
      enter(id, 112 + i * 212, 513, 197, 0.45 + i * 0.13, 12),
    )
    rise(0.08, () =>
      plate('map', 928, 79, 464, 30, 7, '#100d10', (w, h) => {
        // Reframe the original map above its oversized embedded city label.
        c.drawImage(img.map, 0, img.map.height * 0.1, img.map.width, img.map.height * 0.45, 0, h * 0.55, w, h * 0.45)
        box(20, 20, 178, 76, 12, '#111113e8')
        txt('Riyadh', 34, 51, 25, '#fff', 600, 0)
        txt('الرياض', 34, 82, 25, '#fff', 600, 0, 'left', 'Arial')
        for (const [i, [x, y]] of [
          [222, 63],
          [77, 187],
          [264, 239],
          [181, 378],
          [278, 449],
          [67, 480],
        ].entries()) {
          const q = ((t + 3 - i * 0.24) % 2) / 2
          draw(() => {
            c.globalAlpha *= 0.85 * (1 - q)
            arc((w * x) / 325, (h * y) / 514, 22 + 47 * q, 2.4, '#ff665e')
          })
        }
      }),
    )
    enter('gyms', 132, 688, 576, 0.72, 5, 20, '#030304')
  } else if (j === 1) {
    label('HARBOR FITNESS RIYADH', 108, 205, 0.05, '#ffc0b7')
    head('Yoga', 94, 370, 156)
    head('Flow', 94, 510, 156, 0.1)
    enter('group', 105, 583, 384, 0.36, 9)
    enter('dates', 774, 146, 713, 0.08, 4, 16, '#050505')
    enter('ticket', 778, 319, 705, 0.47, 13, 16, '#160d0e')
    gleam(1.37, 777, 318, 707, 460, 12)
    pulse(898, 210, 0.67)
    pulse(1130, 730, 1.65, '#fff', 75)
    rise(2.05, () => {
      box(810, 684, 641, 79, 8, '#185c3a')
      txt('✓  Booking confirmed', 1130, 736, 34, '#fff', 700, -0.02, 'center')
    })
  } else {
    percent(396, 445, 245, 0.68, '#86aaff', 'Credits used', 0.19)
    label('RINGS   /   MEMBERSHIP', 794, 179, 0.04, '#ffb8ac')
    enter('active', 791, 226, 695, 0.1, 12, 0, '#000', (w, h) => {
      const p = ease((t - 0.19) / 1.9)
      box(w * (0.05 + 0.616 * p), h * 0.733, w * 0.616 * (1 - p), h * 0.05, 0, '#292929')
    })
    enter('upgrade', 791, 548, 695, 0.38, 10)
    enter('add', 791, 668, 695, 0.53, 10)
    gleam(1.6, 791, 226, 695, 287, 12)
    pulse(1140, 727, 2.65)
  }
}
function growBars(x, y, w, h, count, at, bg) {
  for (let i = 0; i < count; i++) {
    const p = ease((t - at - i * 0.041) / 1.02)
    if (p < 1) box(x + (i * w) / count, y, w / count + 0.2, h * (1 - p), 0, bg)
  }
}
function crm() {
  if (j === 0) {
    head('Revenue mix', 106, 203, 119)
    label('RINGS   /   GYM CRM', 1172, 193, 0.1, '#ffb9ab')
    enter('rev', 110, 288, 900, 0.19, 14, 0, '#000', () =>
      growBars(98, 89, 736, 267, 23, 0.46, '#191919'),
    )
    enter('donut', 1032, 288, 457, 0.33, 14, 0, '#000', () => {
      let p = ease((t - 0.6) / 1.75)
      if (p < 1) arc(229, 222, 81, 39, '#191919', 1 - p, TAU * p)
    })
  } else if (j === 1) {
    head('Peak hours', 100, 258, 123)
    enter('time', 973, 93, 510, 0.2)
    enter('peak', 109, 351, 1382, 0.24, 16, 0, '#000', (w, h) => {
      let k = smooth((t - 0.55) / 1.52)
      box(w * (0.167 + 0.64 * k), h * 0.197, w * 0.053, h * 0.742, 1, '#ff827817')
      if (t > 2.05)
        draw(() => {
          c.globalAlpha *= smooth((t - 2.05) / 0.4)
          path(w * 0.81, h * 0.777, w * 0.053, h * 0.084, 4)
          c.strokeStyle = '#ff9084'
          c.lineWidth = 3
          c.stroke()
        })
    })
  } else {
    head('Profit and loss', 105, 164, 103)
    label('WEEKLY REPORT', 1258, 153, 0.14, '#ffc1b5')
    enter('profit', 113, 234, 1374, 0.16, 13)
    enter('daily', 113, 385, 812, 0.32, 13, 0, '#000', () =>
      growBars(91, 100, 690, 258, 7, 0.55, '#191919'),
    )
    enter('category', 947, 385, 540, 0.5, 13)
    gleam(1.65, 113, 234, 1374, 116, 12)
  }
}
function two() {
  if (j === 0) {
    head('Two Connect', 90, 205, 126)
    label('ORDER ANALYTICS', 1243, 193, 0.1, '#d7efff')
    for (let i = 0; i < 4; i++) enter('ar' + i, 104 + 352 * i, 288, 337, 0.11 + (3 - i) * 0.095, 13)
    enter('arGauge', 104, 450, 425, 0.39, 15)
    enter('arPlot', 549, 450, 947, 0.24, 15, 0, '#fff', (w, h) => {
      const k = smooth((t - 0.64) / 1.95)
      if (k < 1) {
        const x = 50 + (w - 86) * k
        box(x, 148, w - 32 - x, 181, 0, gradient(x, 0, x + 14, 0, ['#ffffff00', '#fff']))
        const y = [271, 234, 256, 209, 242, 179, 199],
          n = k * 6,
          i = Math.floor(n)
        dot(x + 6, mix(y[i], y[i + 1], smooth(n - i)), 6, '#2636d6')
      }
    })
  } else if (j === 1) {
    label('NETSUITE   /   ITEM LOOKUP', 99, 248, 0, light)
    head('Missing', 88, 404, 134)
    head('SKU', 88, 530, 134, 0.09)
    rise(0.32, () => {
      txt('LAMP-042', 99, 640, 56, ink, 500, 0, 'left', 'Menlo')
      line(100, 668, 100 + 271 * ease((t - 0.47) / 1.1), 668, 5, '#ff838a')
    })
    enter('reason', 777, 109, 709, 0.11, 4, 19)
    enter('steps', 777, 406, 709, 0.39, 5, 19)
    enter('error', 760, 689, 742, 0.82, 13)
    pulse(825, 220, 1.7, '#c02554')
  } else {
    head('English', 96, 202, 110)
    head('Arabic', 1158, 202, 110, 0.13)
    rise(0.17, () => {
      line(589, 161, 1012, 161, 3, '#ffffff82')
      let x = 610 + 380 * (0.5 - 0.5 * Math.cos(t * 2.35))
      dot(x, 161, 9, light)
    })
    enter('enGauge', 142, 282, 557, 0.12, 22)
    enter('arGauge', 901, 282, 557, 0.3, 22)
    for (let x of [142, 901]) {
      const p = ease((t - (x === 142 ? 0.38 : 0.66)) / 1.8)
      if (p < 1)
        draw(() => {
          c.lineCap = 'round'
          arc(
            x + 278.5,
            282 + (x === 142 ? 319 : 317.5),
            148,
            27,
            '#ebeff6',
            0.5 * (1 - p),
            Math.PI * (1 + p),
          )
        })
    }
  }
}
function ee() {
  if (j === 0) {
    label('EXCELLENT ENGLISH', 103, 223, 0.09, light)
    head('Class', 92, 386, 154)
    head('schedule', 92, 523, 147, 0.1)
    rise(0.25, () => {
      for (let i = 0; i < 7; i++) {
        let x = 107 + 82 * i,
          on = i === Math.min(6, Math.floor((t - 0.25) * 1.78))
        box(x, 608, 70, 70, 16, on ? light : '#ffffff16')
        txt(
          ['S', 'M', 'T', 'W', 'T', 'F', 'S'][i],
          x + 35,
          653,
          26,
          on ? base : '#fff',
          600,
          0,
          'center',
        )
      }
    })
    ;[0, 1, 2, 3].forEach((i) => {
      let x = 860 + (i % 2) * 318,
        y = 143 + Math.floor(i / 2) * 315
      enter('class' + i, x, y, 282, 0.06 + i * 0.14, 8, 9, '#203c4b')
    })
  } else if (j === 1) {
    head('Staff requests', 145, 232, 120)
    label('03   /   FORWARDED', 1150, 215, 0.15, light)
    for (let i = 0; i < 3; i++) {
      let p = clamp((t - 0.55 - i * 0.56) / 0.89)
      let x = 184 - 42 * Math.sin(p * Math.PI) ** 2
      enter('q' + i, x, 338 + i * 157, 1230, 0.14 + i * 0.15, 4, 20)
      pulse(x + 1153, 381 + i * 157, 1.04 + i * 0.56, '#da9000', 39)
    }
  } else {
    percent(384, 450, 246, 0.58, light, 'Course progress', 0.15)
    head('Conversation Club', 743, 215, 85)
    enter('course', 779, 315, 671, 0.15, 5, 26, '#172a3b', (w, h) => {
      const p = ease((t - 0.15) / 1.9)
      box(w * (0.025 + 0.55 * p), h * 0.463, w * 0.55 * (1 - p), h * 0.059, 0, '#514b36')
    })
    enter('fees', 779, 607, 671, 0.36, 5, 26, '#172a3b', (w, h) => {
      const p = ease((t - 0.42) / 1.83)
      box(w * (0.023 + 0.715 * p), h * 0.463, w * 0.715 * (1 - p), h * 0.059, 0, '#153e51')
    })
  }
}
function beauty() {
  if (j === 0) {
    label('HEAD2TOES', 107, 256, 0.05, accent)
    head('Beauty', 92, 423, 162)
    head('essentials', 92, 558, 147, 0.1)
    rise(0.32, () => {
      for (let i = 0; i < 6; i++)
        dot(
          127 + i * 58,
          656,
          21 * ease((t - 0.32 - i * 0.07) / 0.6),
          ['#f5b5ac', '#d48a8a', '#c15a67', '#ad3945', '#851836', '#48172b'][i],
        )
    })
    enter('hero', 858, 140, 624, 0.06, 14, 13)
    ;['skin', 'nails', 'hair', 'bodycare'].forEach((id, i) =>
      enter(id, 858 + (i % 2) * 323, 503 + Math.floor(i / 2) * 141, 300, 0.25 + i * 0.12, 5, 8),
    )
    gleam(1.2, 858, 140, 624, 308, 14, 0.32)
    pulse(1328, 558, 2.24, accent)
  } else if (j === 1) {
    label('HEAD2TOES   /   NAIL POLISH', 850, 207, 0.04, accent)
    head('Bubbles Only', 840, 331, 100, 0.1)
    enter('polish', 125, 180, 617, 0.1, 18, 23)
    enter('detail', 857, 409, 600, 0.28, 4, 17)
    enter('cart', 1230, 674, 243, 0.46, 9)
    gleam(1.37, 125, 180, 617, 520, 18, 0.48)
    pulse(1349, 710, 1.45)
    rise(1.7, () => {
      box(1040, 580, 420, 72, 15, '#fff')
      txt('Bag', 1065, 628, 32, ink, 600)
      dot(1405, 616, 25, accent)
      txt(t < 2.05 ? '1' : '2', 1405, 626, 28, '#fff', 700, 0, 'center')
    })
  } else {
    head('Checkout', 99, 389, 142)
    label('HEAD2TOES', 111, 236, 0.1, accent)
    rise(0.3, () => {
      txt('2 items', 109, 487, 54, ink, 400, -0.045)
      line(108, 532, 637, 532, 2, '#9b4f6270')
    })
    rise(0.45, () =>
      txt('AED 48.16', 105, 641, 93, accent, 600),
    )
    enter('coupon', 815, 105, 660, 0.11, 14)
    enter('summary', 815, 345, 660, 0.28, 10)
    rise(0.48, () => {
      box(813, 689, 664, 92, 12, '#fff')
      txt('Total payment', 839, 724, 21, ink, 600)
      txt('AED 48.16', 839, 759, 29, ink, 700)
      box(1180, 705, 275, 60, 8, accent)
      txt('Proceed to checkout', 1317, 744, 20, '#fff', 700, 0, 'center')
    })
    pulse(1323, 739, 2.16, accent)
  }
}
function offerly() {
  if (j === 0) {
    head('Offerly', 91, 472, 187)
    label('CARDHOLDER OFFERS', 108, 297, 0.15, '#edc9ff')
    rise(0.26, () => txt('Find participating brands', 109, 564, 44, ink, 400, -0.035))
    for (let i = 0; i < 8; i++) {
      const outer = true,
        a = i / 8 * TAU + t * 0.11,
        r = 270
      let x = 1141 + r * Math.cos(a),
        y = 453 + r * Math.sin(a),
        s = outer ? 116 : 109
      rise(
        0.04 * (i % 10),
        () => {
          dot(x, y, s * 0.53, '#fff')
          plate('logo' + i, x - s / 2, y - s / 2, s, s / 2)
        },
        0,
        30,
      )
    }
    rise(0.05, () => txt('%', 1141, 487, 94, 'white', 600, -0.04, 'center'))
  } else if (j === 1) {
    head('Nearby', 98, 384, 145)
    head('offers', 98, 516, 145, 0.08)
    label('MAYFAIR   /   LONDON', 109, 227, 0.13, light)
    enter('london', 874, 80, 574, 0.09, 36, 6, '#a773f6', (w, h) => {
      for (let q = 0; q < 2; q++) {
        const p = (t * 0.59 + 0.5 * q) % 1
        draw(() => {
          c.globalAlpha *= 1 - p
          arc(w * 0.71, h * 0.48, 35 + 142 * p, 3, '#c486ff')
        })
      }
    })
    if (t < 1.4) {
      const q = ease((t - 0.35) / 0.85)
      draw(() => {
        c.globalAlpha *= 1 - smooth((t - 1.05) / 0.35)
        const x = mix(650, 1005, q), y = mix(430, 420, q)
        draw(() => {
          c.beginPath(); c.arc(x, y, 40, 0, TAU); c.clip()
          c.drawImage(img.london, 132, 451, 145, 145, x - 40, y - 40, 80, 80)
        })
      })
    }
    rise(0.52, () => {
      box(107, 599, 563, 176, 18, '#fff')
      dot(160, 650, 27, '#dc0034')
      txt('%', 160, 661, 31, '#fff', 700, 0, 'center')
      txt('Nearby offer', 207, 649, 34, '#201434', 700)
      txt('Cardholder savings', 207, 698, 27, '#604d72', 500)
      txt('Example offer', 207, 735, 21, '#8053ad', 600)
    })
  } else {
    head('My cards', 91, 368, 142)
    enter('bank', 105, 461, 522, 0.13, 7, 17, '#121215')
    enter('addCards', 93, 603, 546, 0.4, 10)
    for (let i = 0; i < 3; i++)
      rise(
        0.07 + 0.14 * i,
        (p) => {
          let y = 125 + i * 157,
            x = 826 + i * 21
          draw(() => {
            c.translate(x + 289, y + 175)
            c.rotate((i - 1) * 0.075 * (1 + 0.7 * (1 - p)))
            c.translate(-289, -175)
            box(
              0,
              0,
              578,
              349,
              26,
              gradient(
                0,
                0,
                578,
                349,
                [
                  ['#252648', '#111222'],
                  ['#4845d9', '#331765'],
                  ['#994eff', '#4b05aa'],
                ][i],
              ),
            )
            path(0, 0, 578, 349, 26)
            c.strokeStyle = '#ffffff63'
            c.lineWidth = 2
            c.stroke()
            c.clip()
            for (let n = 0; n < 26; n++)
              arc(533 + 12 * Math.sin(t), 336, 113 + n * 7, 1.6, '#ffffff48')
            txt('Emirates NBD', 37, 67, 34, '#fff', 600, -0.035)
            txt('Platinum Plus', 39, 299, 27, '#fff', 500, -0.03)
            box(38, 142, 64, 49, 9, gradient(38, 142, 92, 198, ['#fff8ce', '#b29562', '#fff4bf']))
            for (let n = 0; n < 4; n++) line(54 + n * 10, 143, 54 + n * 10, 190, 1, '#5e422772')
            dot(476, 287, 28, '#ff4a38')
            dot(510, 287, 28, '#ffbc29e6')
          })
        },
        0,
        92,
      )
    gleam(1.38, 887, 469, 560, 317, 33, 0.22)
    pulse(350, 635, 2.5)
  }
}
const scenes = {
  rings: rings,
  'rings-crm': crm,
  'two-connect': two,
  'ee-institution': ee,
  head2toes: beauty,
  offerly,
}
function render(index, time) {
  j = index
  t = time
  backdrop()
  draw(scenes[project])
}
// Hold the product outcome through the last frame.
function frame(seconds) {
  c.setTransform(W / 1600, 0, 0, H / 900, 0, 0)
  c.imageSmoothingQuality = 'high'
  const starts = [0, 3.2, 7.2]
  const idx = seconds < 3.2 ? 0 : seconds < 7.2 ? 1 : 2
  const phase = seconds - starts[idx]
  render(idx, phase + 0.6)
  // Complete each transition at its chapter marker and hold the final state.
  const nextAt = starts[idx + 1]
  if (nextAt !== undefined && seconds >= nextAt - 0.4) {
    const p = smooth((seconds - (nextAt - 0.4)) / 0.4)
    const x = -320 + 2240 * p
    draw(() => {
      c.beginPath()
      c.moveTo(-2, 0); c.lineTo(x + 190, 0); c.lineTo(x - 188, 900); c.lineTo(-2, 900)
      c.closePath(); c.clip()
      render(idx + 1, 0.6)
    })
  }
}

async function encode(folder) {
  const args = [
    '-loglevel',
    'error',
    '-y',
    '-f',
    'rawvideo',
    '-pix_fmt',
    'rgba',
    '-s',
    W + 'x' + H,
    '-r',
    String(FPS),
    '-i',
    'pipe:0',
  ]
  for (const [name, w, crf] of master
    ? [[project, 3840, 13]]
    : [
        ['film', 1920, 15],
        ['mobile', 1280, 16],
      ])
    args.push(
      '-vf',
      'scale=' + w + ':-2:flags=lanczos:out_color_matrix=bt709,format=yuv420p',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-vcodec',
      'libx264',
      '-threads',
      '4',
      '-g',
      '96',
      '-crf',
      String(crf),
      '-preset',
      'fast',
      '-movflags',
      '+faststart',
      folder + '/' + name + '.mp4',
    )
  const proc = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'inherit'] })
  const done = once(proc, 'close')
  for (let i = 0; i < FPS * 12; i++) {
    frame(i / FPS)
    if (!proc.stdin.write(Buffer.from(C.data()))) await once(proc.stdin, 'drain')
  }
  proc.stdin.end()
  if ((await done)[0]) throw Error('ffmpeg')
}
async function main() {
  for (const file of fs.readdirSync('scripts/films/products/plates').filter((f) => f.endsWith('.png')))
    img[file.split('.')[0]] = await loadImage('scripts/films/products/plates/' + file)
  for (project of process.argv.length > 3 ? process.argv.slice(3) : ['rings', 'head2toes', 'offerly']) {
    ;[base, accent, light] = colors[project]
    paper = project === 'head2toes'
    ink = paper ? '#47162a' : '#fff'
    back = surface()
    const folder = 'public/assets/' + project
    fs.mkdirSync(folder, { recursive: true })
    if (master) {
      await encode(folder)
      console.log('Rendered master', project)
      continue
    }
    frame(0.5)
    await sharp(C.toBuffer('image/png')).resize(1440).webp({ quality: 92, smartSubsample: true }).toFile(folder + '/still.webp')
    if (process.argv[2] === 'render') await encode(folder)
    console.log('Finished', project)
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
