// The same QR purchase, seller flag and spending plan as the FUSE wallet demo.
const ink = '#092825'
const white = '#f6fffa'
const mint = '#85ffd0'
const gold = '#ffdb91'
const tau = 2 * Math.PI
const progress = (t, start, duration) => Math.min(1, Math.max(0, (t - start) / duration))
const ease = (t, start, duration) => 1 - (1 - progress(t, start, duration)) ** 3

function gradient(c, x, y, w, h, ...stops) {
  const g = c.createLinearGradient(x, y, x + w, y + h)
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s))
  return g
}

function rect(c, x, y, w, h, r, color, line = 0) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  if (line) {
    c.lineWidth = line
    c.strokeStyle = color
    c.stroke()
  } else {
    c.fillStyle = color
    c.fill()
  }
}

function label(c, str, x, y, sz, color = white, weight = 700, spacing = -0.035, align = 'left') {
  c.font = weight + ' ' + sz + 'px Manrope, sans-serif'
  c.letterSpacing = sz * spacing + 'px'
  c.fillStyle = color
  c.textAlign = align
  c.fillText(str, x, y)
}

function arc(c, x, y, r, a, b, color, w) {
  c.beginPath()
  c.arc(x, y, r, a, b)
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}

function background(c, scene, t) {
  const x = 1380 + 80 * Math.cos((t * tau) / 12)
  const y = 425 + 50 * Math.sin((t * tau) / 12)
  const g = c.createRadialGradient(x, y, 0, x, y, 1550)
  g.addColorStop(0, scene === 1 ? '#167c72' : '#32d3ac')
  g.addColorStop(0.39, '#036659')
  g.addColorStop(0.7, '#042e31')
  g.addColorStop(1, '#02171d')
  c.fillStyle = g
  c.fillRect(0, 0, 1920, 1080)
  c.save()
  c.translate(x, y)
  c.rotate(-0.56 + 0.045 * Math.sin((t * tau) / 12))
  c.strokeStyle = gradient(c, -1200, 0, 1950, 0, '#ceffea00', '#ceffea38', '#ceffea44')
  c.beginPath()
  for (let i = 0; i < 53; i++) {
    const rx = 475 + i * 19
    c.moveTo(rx, 0)
    c.ellipse(0, 0, rx, 194 + i * 13, 0, 0, tau)
  }
  c.lineWidth = 1.65
  c.stroke()
  c.restore()
}

function chip(c) {
  const metal = gradient(c, 58, 205, 84, 98, '#c48e44', '#ffec9f', '#fffde4', '#e3b350', '#fff2aa')
  rect(c, 58, 205, 106, 80, 14, metal)
  c.strokeStyle = '#6e4a2299'
  c.lineWidth = 2
  c.stroke(
    new Path2D(
      'M58 232H91L74 205M58 257H91L74 285M164 232H131L148 205M164 257H131L148 285M91 232V257H131V232Z M58 244H91M131 244H164',
    ),
  )
  for (let r = 10; r <= 47; r += 12) arc(c, 182, 245, r, -0.72, 0.72, white, 5)
}

function card(c, logo, back, angle, x, y, time) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.transform(1, 0, 0.065, 0.97, -400, -250)
  c.shadowBlur = 55
  c.shadowOffsetY = 36
  c.shadowColor = '#00131599'
  rect(c, 0, 0, 800, 500, 39, ink)
  c.shadowColor = 'transparent'
  rect(
    c,
    -3,
    0,
    806,
    507,
    41,
    gradient(c, 0, 0, 780, 510, '#edfffa', '#697880', '#d2f3dd', '#445655'),
  )
  const colors = back
    ? ['#104454', '#2ca7a7', '#83ffe3', '#43d498']
    : ['#242c30', '#172027', '#051b1f', '#153630']
  rect(c, 0, 0, 800, 500, 38, gradient(c, 0, 0, 790, 380, ...colors))
  c.clip()
  c.lineWidth = 2
  c.strokeStyle = back ? '#074b3a36' : '#4fffc186'
  c.beginPath()
  const wave = 48 * Math.sin(time * 1.26)
  for (let i = 0; i < 105; i++) {
    c.moveTo(252 + i * 3.8, 553)
    c.bezierCurveTo(395 + wave + i * 1.9, i * 3, 590 + i * 1.5, 245 + i * 2.8, 878, -109 + i * 1.8)
  }
  c.stroke()
  chip(c)
  label(c, 'FUSE', 54, 105, 68, white, 800)
  c.drawImage(logo, 661, 49, 85, 92)
  label(c, '••••   ••••   ••••   2048', 54, 438, 31, white, 700, 0.105)
  if (!back) label(c, 'DEBIT', 740, 438, 28, white, 800, 0.09, 'right')
  c.fillStyle = gradient(c, 870 - time * 375, 0, 680, 320, '#edfff500', '#edfff527', '#edfff500')
  c.fillRect(0, 0, 800, 500)
  c.restore()
}

function headphones(c, x, y, color) {
  arc(c, x, y + 1, 29, Math.PI, tau, color, 6)
  for (const sign of [-1, 1]) rect(c, x + sign * 24 - 8, y - 2, 16, 29, 6, color)
}

function intro(c, t, logo) {
  const spread = ease(t, 0, 1.7)
  const lift = Math.sin(t * 1.55)
  card(c, logo, true, 0.08 + 0.12 * spread, 1320 + 12 * spread, 447 - 20 * spread + 10 * lift, t)
  card(
    c,
    logo,
    false,
    -0.075 - 0.083 * spread,
    1260 - 20 * spread,
    601 + 44 * spread - 15 * lift,
    t,
  )
  label(c, 'MOBILE WALLET', 140, 212, 34, mint, 800, 0.15)
  label(c, 'FUSE', 123, 463, 252, white, 800, -0.053)
  label(c, 'Available balance', 141, 582, 43, '#beebdf', 600)
  label(c, '$1,000.00', 133, 697, 109, white, 700, -0.05)
  const appear = ease(t, 0.75, 0.6)
  c.save()
  c.globalAlpha *= appear
  c.translate(132, 782 + (1 - appear) * 55)
  rect(c, 0, 0, 655, 148, 32, '#d6fff414')
  rect(c, 0, 0, 655, 148, 32, '#acffec4d', 2)
  headphones(c, 68, 74, mint)
  label(c, 'QR request', 128, 57, 32, mint, 650, 0)
  label(c, 'Headphones', 126, 111, 45)
  label(c, '$185', 617, 93, 57, white, 750, -0.035, 'right')
  c.restore()
}

function review(c, t) {
  label(c, 'QR PAYMENT', 144, 234, 35, mint, 800, 0.14)
  label(c, '$185', 126, 506, 258, white, 800, -0.075)
  headphones(c, 176, 607, mint)
  label(c, 'Headphones', 240, 630, 66)
  const approved = t > 3.02
  rect(c, 143, 751, 82, 82, 41, approved ? mint : gold)
  if (approved) {
    c.lineWidth = 7
    c.strokeStyle = ink
    c.stroke(new Path2D('M165 792L179 806L204 778'))
  } else {
    for (const x of [171, 188]) rect(c, x, 774, 9, 36, 4, ink)
  }
  label(c, approved ? 'Payment approved' : 'Payment on hold', 257, 812, 56, approved ? mint : gold)
  c.save()
  c.translate(870, 144 + 18 * (1 - ease(t, 0, 0.5)))
  c.shadowColor = '#02171573'
  c.shadowOffsetY = 28
  c.shadowBlur = 45
  rect(c, 0, 0, 920, 790, 50, white)
  c.shadowColor = 'transparent'
  label(c, 'Review payment', 66, 121, 76, ink, 800, -0.05)
  for (const [i, reason] of ['First purchase here', 'Unusually large amount'].entries()) {
    const y = 240 + i * 116
    const flag = ease(t, 0.21 + i * 0.57, 0.5)
    c.save()
    c.globalAlpha *= 0.54 + 0.46 * flag
    c.translate(22 * (1 - flag), y)
    rect(c, 68, -36, 70, 70, 35, '#ffe8b6')
    label(c, '!', 103, 16, 48, '#7b4500', 800, 0, 'center')
    label(c, reason, 168, 17, 52, ink, 650)
    c.restore()
  }
  rect(c, 68, 455, 784, 2, 1, '#c4ddd3')
  label(c, 'Balance if approved', 67, 550, 43, '#43635b', 600)
  label(c, '$815.00', 850, 554, 52, ink, 800, -0.03, 'right')
  const tap = progress(t, 2.87, 0.5)
  c.save()
  if (approved) c.globalAlpha *= 0.35
  rect(c, 68, 624, 343, 113, 56, '#98b7ae', 3)
  label(c, 'Decline', 240, 697, 47, ink, 700, -0.03, 'center')
  c.restore()
  c.translate(651, 681)
  const scale = 1 - 0.045 * Math.sin(Math.PI * tap)
  c.scale(scale, scale)
  rect(c, -202, -57, 404, 113, 56, approved ? mint : ink)
  label(
    c,
    approved ? 'Approved' : 'Approve',
    0,
    16,
    47,
    approved ? ink : white,
    750,
    -0.03,
    'center',
  )
  c.globalAlpha *= 1 - tap
  arc(c, 0, 0, 45 + 110 * tap, 0, tau, tap ? '#0ab887' : 'transparent', 6)
  c.restore()
}

function receipt(c, t, logo) {
  label(c, 'AVAILABLE BALANCE', 140, 294, 34, mint, 800, 0.14)
  label(c, '$815.00', 125, 502, 172, white, 800, -0.064)
  c.drawImage(logo, 142, 633, 76, 82)
  label(c, 'FUSE', 249, 698, 72, white, 800)
  label(c, '••••  2048', 490, 695, 49, mint, 700, 0.045)
  c.save()
  c.translate(950, 124 + 32 * (1 - ease(t, 0, 0.65)))
  c.shadowColor = '#011d1c66'
  c.shadowBlur = 48
  c.shadowOffsetY = 24
  rect(c, 0, 0, 829, 812, 46, white)
  c.shadowColor = 'transparent'
  rect(c, 351, 53, 128, 128, 64, '#03634c')
  c.lineWidth = 11
  c.strokeStyle = mint
  c.setLineDash([95 * ease(t + 0.06, 0, 0.48), 110])
  c.stroke(new Path2D('M385 117L406 139L445 96'))
  c.setLineDash([])
  label(c, 'Payment complete', 414, 272, 64, ink, 800, -0.045, 'center')
  label(c, 'Headphones', 66, 406, 48, ink)
  label(c, '$185.00', 759, 406, 50, ink, 800, -0.03, 'right')
  label(c, 'QR payment', 67, 466, 36, '#426a60', 600)
  for (let i = 0; i < 28; i++) rect(c, 67 + i * 25, 532, 13, 3, 1, '#a2c3b9')
  label(c, 'Wants', 66, 655, 48, ink)
  label(c, '$185 / $300', 759, 655, 48, ink, 700, -0.03, 'right')
  rect(c, 67, 706, 694, 37, 19, '#cde6dc')
  rect(
    c,
    67,
    706,
    (694 * ease(t, 0, 0.48) * 185) / 300,
    37,
    19,
    gradient(c, 67, 0, 430, 0, '#039d88', '#0ec27a'),
  )
  c.restore()
}

export function draw(ctx, scene, t, logo) {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  background(ctx, scene, scene * 4 + t)
  if (scene === 0) intro(ctx, t, logo)
  if (scene === 1) review(ctx, t)
  if (scene === 2) receipt(ctx, t, logo)
  ctx.restore()
}
