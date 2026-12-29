// Run from the portfolio root. Crop coordinates refer to a 600 x 375 proof
// of each 2880 x 1800 capture. Source pixels are sampled once, at render size.
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { rename } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import sharp from 'sharp'

// Each scene specifies the screen, title, value, caption and camera rectangle.
// Screen coordinates are 600×375 for dashboards and 864×1810 for the phone.
const films = {
  rings: [
    'Rings   /   Member app',
    '#ff5349',
    [
      ['gyms', 'Find a|class.', 'Morning Yoga', 'Riyadh', [25, 616, 817, 450]],
      ['book', 'Pick a|session.', 'Monday, 9 AM', '60 minutes', [28, 826, 810, 788]],
      ['review', 'Add a|shake.', '3.45 credits', 'With VAT', [26, 681, 814, 243]],
    ],
  ],
  'rings-crm': [
    'Rings   /   Gym CRM',
    '#ff6650',
    [
      ['bookings', 'Check|turnout.', '38 attended', '87 bookings', [129, 151, 465, 44]],
      ['classes', 'Measure|attendance.', '71.7%', '38 of 53 due bookings', [282, 160, 156, 70]],
      ['peaks', 'Find the|peak.', 'Saturday', '14 bookings at 6 AM', [130, 106, 216, 148]],
    ],
  ],
  'two-connect': [
    'Two Connect   /   Operations',
    '#719aff',
    [
      [
        'trend',
        'Check the|sync rate.',
        '98% synced',
        'Excluding pending orders',
        [440, 56, 146, 142],
      ],
      ['orders', 'Open the|failed order.', 'ZID-84932', 'Clay House', [110, 255, 478, 43]],
      ['diagnostics', 'Trace the|error.', 'LAMP-042', 'Missing in NetSuite', [315, 194, 284, 170]],
    ],
  ],
  'ee-institution': [
    'Excellent English   /   Student CRM',
    '#54cee9',
    [
      ['week', 'Review the|schedule.', '5 lessons', 'Conversational English', [132, 120, 461, 187]],
      [
        'attendance',
        'Verify the|lesson.',
        '90 minutes',
        'Attended and payable',
        [246, 194, 346, 66],
      ],
      ['hours', 'Check the|balance.', '27 hours left', '3 of 30 hours taught', [131, 79, 462, 110]],
    ],
  ],
}
const ease = (n) => {
  const x = Math.min(1, Math.max(0, n))
  return x * x * (3 - 2 * x)
}
const canvas = createCanvas(1920, 1080)
const ctx = canvas.getContext('2d')
const font = '"Helvetica Neue", Arial, sans-serif'
function label(text, x, y, size, color, weight = 500, maxWidth = 1740) {
  ctx.font = weight + ' ' + size + 'px ' + font
  ctx.letterSpacing = (size > 70 ? -0.055 * size : -0.016 * size) + 'px'
  ctx.fillStyle = color
  ctx.fillText(text, x, y, maxWidth)
}
function box(x, y, w, h, r, color) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fillStyle = color
  ctx.fill()
}
async function render(slug) {
  const root = 'public/assets/' + slug + '/'
  const [title, ink, story] = films[slug]
  const phone = slug === 'rings'
  const read = (key) => loadImage(root + (phone ? 'iphone/' : 'screens/') + key + '.webp')
  const captures = await Promise.all(story.map(([key]) => read(key)))
  const extra = phone && (await read('shake'))
  const mix = (a, b, k) => a + (b - a) * k
  function scene(t) {
    const i = t >= 7.2 ? 2 : t >= 3.2 ? 1 : 0
    const start = [0, 3.2, 7.2][i],
      stop = [3.2, 7.2, 12][i]
    const time = t - start,
      phase = time / (stop - start)
    const [, headline, value, detail, [cx, cy, cw, ch]] = story[i]
    const selected = phone && t >= 8.85
    const image = selected ? extra : captures[i]

    const exit = ease((t - stop + 0.32) / 0.32)
    const full =
      (slug === 'two-connect' && i === 1) ||
      (slug === 'ee-institution' && i === 1) ||
      (slug === 'rings-crm' && i === 0)
    const focus = 0.75 * ease((phase + 0.04) / 0.7) + 0.25 * phase
    const sw = phone ? 864 : 600,
      sh = phone ? 1810 : 375
    const endW = full ? 1710 : 1080
    const zoom0 = phone ? 0.51 + phase * 0.03 : full ? 2.85 : 1.8
    const zoom1 = Math.min(endW / cw, (full ? 390 : 645) / ch)
    const zoom = mix(zoom0, zoom1, focus)
    const ww = phone ? sw * zoom : full ? 1710 : mix(1080, Math.min(1080, cw * zoom1 + 24), focus)
    const hh = phone
      ? sh * zoom
      : mix(
          full ? 415 : 675,
          Math.min(full ? 415 : 675, ch * zoom1 + (slug === 'two-connect' ? 8 : 36)),
          focus,
        )
    const x = full ? 960 : phone ? 1320 : 1300,
      y = full ? 511 : 537
    const base = ctx.createRadialGradient(1330, 440, 80, 1310, 450, 1300)
    base.addColorStop(0, ink + '57')
    base.addColorStop(0.6, ink + '19')
    base.addColorStop(1, ink + '00')
    ctx.fillStyle = '#090a0d'
    ctx.fillRect(0, 0, 1920, 1080)
    ctx.fillStyle = base
    ctx.fillRect(0, 0, 1920, 1080)
    ctx.save()
    ctx.globalAlpha = 1 - exit * 0.8
    ctx.translate(0, -36 * exit)
    const lift = 1 - ease((time - 0.14) / 0.56)
    if (full) {
      label(headline.replace('|', ' '), 86, 242, 108, 'white', 650, 1670)
      label(value, 90, 854 + lift * 24, 76, ink, 600)
      label(detail, 94, 917 + lift * 24, 44, '#edeef2', 450)
    } else {
      const size = Math.min(140, 1250 / Math.max(...headline.split('|').map((t) => t.length)))
      headline
        .split('|')
        .forEach((word, j) => label(word, 83, 461 + j * size * 0.94, size, 'white', 650, 656))
      label(selected ? '5.18 credits' : value, 89, 748 + lift * 24, 68, ink, 600, 638)
      label(detail, 91, 815 + lift * 24, 42, '#e2e4e9', 400, 641)
    }
    ctx.translate(x - 36 * exit, y)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    // Keep the detail inside the visible viewport even for edge-aligned fields.
    const track = (size, length, center) => {
      const d = size * zoom - length
      return d <= 0 ? -d / 2 : Math.max(-d, Math.min(0, length / 2 - center * zoom))
    }
    const px = track(sw, ww, cx + cw / 2) - ww / 2
    const py = phone ? -mix(sh / 2, cy + ch / 2, focus) * zoom : track(sh, hh, cy + ch / 2) - hh / 2
    if (phone) {
      ctx.rotate((1 - focus) * (-0.067 + 0.025 * i))
    } else {
      box(-ww / 2 - 2, -hh / 2 - 2, ww + 4, hh + 4, 23, '#ffffff50')
      ctx.beginPath()
      ctx.roundRect(-ww / 2, -hh / 2, ww, hh, 22)
      ctx.clip()
    }
    ctx.drawImage(image, px, py, sw * zoom, sh * zoom)
    // Draw the guide around the real selection, at the same scale as the UI.
    let target = [cx, cy, cw, ch]
    if (slug === 'rings-crm' && i === 2) target = [210, 222, 28, 16]
    if (slug === 'rings-crm' && i === 0) target = [478, 153, 111, 39]
    if (slug === 'ee-institution' && i === 0) target = [133, 145, 456, 65]
    if (slug === 'two-connect' && i === 0) target = [455, 85, 122, 83]
    if (slug === 'two-connect' && i === 2) target = [325, 315, 266, 44]
    if (phone && i === 1) target = [72, 1148, 716, 130]
    const [tx, ty, tw, th] = target
    const reveal = ease((phase - 0.36) / 0.37)
    if (reveal > 0) {
      ctx.save()
      ctx.translate(px + tx * zoom, py + ty * zoom)
      const w = tw * zoom,
        h = th * zoom
      ctx.beginPath()
      ctx.roundRect(3, 3, w - 6, h - 6, Math.min(14, h / 5))
      ctx.lineWidth = 5
      ctx.strokeStyle = phone
        ? '#ff584f'
        : slug === 'ee-institution'
          ? '#0b91a7'
          : slug === 'two-connect'
            ? '#3158f9'
            : '#f33030'
      const line = 2 * (w + h)
      ctx.setLineDash([line * reveal, line])
      ctx.stroke()
      ctx.restore()
    }
    ctx.restore()
    label(title, 91, 112, 40, '#f3f3f5', 550)
    for (let j = 0; j < 3; j++) {
      box(92 + j * 110, 962, 98, 6, 3, '#4b4c50')
      if (j <= i) box(92 + j * 110, 962, 98 * (i === j ? phase : 1), 6, 3, ink)
    }
    label('0' + (i + 1) + ' / 03', 449, 976, 34, '#dedee2', 450)
  }
  // Pre-render each landing so seeks start on a clean frame and the preview
  // returns to the first frame before the browser rewinds the video.
  const landings = [3.2, 7.2, 0].map((time) => {
    scene(time)
    const next = createCanvas(canvas.width, canvas.height)
    next.getContext('2d').drawImage(canvas, 0, 0)
    return next
  })
  function frame(t) {
    scene(t)
    const i = t >= 7.2 ? 2 : t >= 3.2 ? 1 : 0
    const remaining = [3.2, 7.2, 12][i] - t
    if (remaining >= 0.32) return
    ctx.save()
    ctx.globalAlpha = ease(1 - remaining / 0.32)
    ctx.drawImage(landings[i], 0, 0)
    ctx.restore()
  }
  async function still(t, file, width) {
    frame(t)
    await sharp(canvas.toBuffer('image/png'))
      .resize(width)
      .webp({ quality: 93 })
      .toFile(root + file + '.webp')
  }
  await still(0, 'still', 1920)
  await still(5, 'preview', 1440)
  await still(11.45, 'outcome', 1920)
  if (process.argv.includes('--proof')) return
  const encoder = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      '1920x1080',
      '-r',
      '60',
      '-i',
      '-',
      ...['film', 'mobile'].flatMap((name, i) => [
        '-vf',
        i ? 'scale=1280:720:flags=lanczos' : 'null',
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-threads',
        '4',
        '-preset',
        'veryfast',
        '-g',
        '60',
        '-crf',
        i ? '20' : '18',
        '-movflags',
        '+faststart',
        root + name + '.next.mp4',
      ]),
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const done = once(encoder, 'close')
  for (let f = 0; f < 720; f++) {
    frame(f / 60)
    if (!encoder.stdin.write(Buffer.from(canvas.data()))) await once(encoder.stdin, 'drain')
  }
  encoder.stdin.end()
  if ((await done)[0]) throw Error('Encoding failed for ' + slug)
  for (const name of ['film', 'mobile'])
    await rename(root + name + '.next.mp4', root + name + '.mp4')
  console.log('Rendered', slug)
}
for (const key of Object.keys(films))
  if (!process.argv[2] || process.argv[2].startsWith('--') || key === process.argv[2])
    await render(key)
