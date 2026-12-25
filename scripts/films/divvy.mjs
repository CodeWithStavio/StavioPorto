// The same weekend trip as the interactive ledger. One colour per traveller.
const paper = '#fffaf0'
const gold = '#ffcb44'
const ink = '#221b16'
const friends = [
  { name: 'Maya', colour: '#ffacbc', paid: 90 },
  { name: 'Omar', colour: '#9ad6ff', paid: 50 },
  { name: 'Lea', colour: gold, paid: 16 },
]
const bills = [
  ['Stay', 90, 'Maya paid $90'],
  ['Dinner', 48, 'Omar paid $32  +  Lea paid $16'],
  ['Taxi', 18, 'Omar paid $18'],
]
const tau = Math.PI * 2
const ramp = (time, start, duration) => {
  const x = Math.min(1, Math.max(0, (time - start) / duration))
  return x * x * (3 - 2 * x)
}

function gradient(c, x, y, w, h, colours) {
  const g = c.createLinearGradient(x, y, x + w, y + h)
  colours.forEach((v, i) => g.addColorStop(i / (colours.length - 1), v))
  return g
}

function text(c, value, x, y, size, colour, weight = 700, align = 'left', mono = false) {
  c.fillStyle = colour
  c.textAlign = align
  c.textBaseline = 'middle'
  c.letterSpacing = (mono ? 0 : -0.052 * size) + 'px'
  c.font = weight + ' ' + size + 'px ' + (mono ? 'monospace' : 'Manrope')
  c.fillText(value, x, y)
}

function disc(c, x, y, r, colour) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = colour
  c.fill()
}

function line(c, x, y, endX, endY, colour, width = 2) {
  c.strokeStyle = colour
  c.lineWidth = width
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(endX, endY)
  c.stroke()
}

function person(c, index, x, y, r) {
  const { colour, name } = friends[index]
  disc(c, x, y, r, colour)
  text(c, name[0], x, y, r * 1.07, ink, 800, 'center')
}

function studio(c, t, centre) {
  const x = centre + 90 * Math.sin(t * 0.6)
  const g = c.createRadialGradient(x, 330, 5, x, 330, 1450)
  g.addColorStop(0, '#65482a')
  g.addColorStop(0.42, '#39281b')
  g.addColorStop(1, '#16130f')
  c.fillStyle = g
  c.fillRect(0, 0, 1920, 1080)
  // Brushed concentric grooves, like a minted coin.
  c.save()
  c.translate(centre, 510)
  c.rotate(0.16 * Math.sin(t * 0.75) - 0.28)
  c.scale(0.79, 1)
  for (let r = 295; r <= 1750; r += 46) {
    c.beginPath()
    c.arc(0, 0, r, 0, tau)
    c.strokeStyle = gradient(c, 0, -r, 0, 2 * r, ['#ffe3ac03', '#ffcd7429', '#ffebc905'])
    c.lineWidth = 2.5
    c.stroke()
  }
  c.restore()
}

function brand(c, logo, label) {
  c.save()
  c.beginPath()
  c.roundRect(142, 128, 80, 80, 21)
  c.fillStyle = gold
  c.fill()
  c.drawImage(logo, 159, 145, 46, 46)
  text(c, label, 254, 170, 32, paper, 600, 'left', true)
  c.restore()
}

// Orthographic projection of a ridged edge and embossed, foil-stamped face.
function coin(c, logo, x, y, r, tilt, turn) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  const face = Math.cos(turn)
  const width = r * 0.23 * Math.sin(turn)
  c.scale(face, 1)
  const edge = gradient(c, 0, -r, 0, 2 * r, [
    '#fff6bb',
    '#a0650f',
    '#ffcb42',
    '#ffec95',
    '#884011',
    '#cf8211',
  ])
  disc(c, width / face, 0, r, edge)
  for (let i = 1; i < 68; i++) {
    const a = (i * Math.PI) / 68
    line(
      c,
      r * Math.sin(a),
      r * Math.cos(a),
      r * Math.sin(a) + width / face,
      r * Math.cos(a),
      '#7e410784',
      1.7,
    )
  }
  disc(c, 0, 0, r, gradient(c, 0, -r, 0, r * 2, ['#fff6b8', '#ffca42', '#ba6b03', '#ffe794']))
  disc(c, 0, 0, r * 0.962, '#ae6214')
  disc(
    c,
    0,
    0,
    r * 0.948,
    gradient(c, -r, -r, r * 2, r * 2, ['#ffcc42', '#db8013', '#fff197', '#b86c10']),
  )
  disc(c, 0, 0, r * 0.882, '#fff3a7')
  disc(
    c,
    0,
    0,
    r * 0.862,
    gradient(c, -r, -r, r * (1.5 + face), 2 * r, ['#df901a', '#ffcf52', '#ffe68a', '#cd760b']),
  )
  c.rotate(turn - 0.55)
  c.globalAlpha *= 0.67
  c.drawImage(logo, -0.54 * r, -0.54 * r, 1.08 * r, 1.08 * r)
  c.restore()
}

function trip(c, t, logo) {
  studio(c, t, 1320)
  brand(c, logo, 'SHARED EXPENSES')
  text(c, 'Divvy', 120, 401, 258, paper, 800)
  text(c, 'Weekend trip', 143, 697, 81, gold, 700)
  friends.forEach((friend, i) => {
    const x = 186 + i * 240
    person(c, i, x, 842, 43)
    text(c, friend.name, x + 65, 842, 45, paper)
  })
  coin(c, logo, 1656, 257 - 22 * Math.sin(t * 1.7), 120, -0.44, 0.8 + 0.48 * Math.sin(t * 1.5))

  c.save()
  c.translate(1300 + 13 * Math.sin(t), 525 + 14 * Math.cos(t * 1.6))
  c.rotate(-0.09 + 0.04 * Math.sin(t * 1.45))
  c.translate(-300, -409)
  c.beginPath()
  for (let i = 0; i <= 50; i++) c.lineTo(12 * i, (i % 2) * 13)
  for (let i = 50; i >= 0; i--) c.lineTo(12 * i, 818 - (i % 2) * 13)
  c.closePath()
  c.save()
  c.shadowColor = '#100802b0'
  c.shadowBlur = 54
  c.shadowOffsetY = 37
  c.shadowOffsetX = 12
  c.fillStyle = gradient(c, 0, 0, 70, 800, [
    '#ded4be',
    '#fffef9',
    '#f9f4e7',
    '#fffef9',
    '#f6eee1',
    '#fffdf8',
  ])
  c.fill()
  c.restore()
  c.drawImage(logo, 257, 53, 86, 86)
  text(c, 'WEEKEND TRIP', 300, 196, 46, ink, 700, 'center', true)
  c.setLineDash([11, 9])
  for (const y of [249, 615]) line(c, 45, y, 555, y, '#775942', 2)
  c.setLineDash([])
  bills.forEach(([name, amount, payer], i) => {
    const y = 309 + 116 * i
    text(c, name, 45, y, 42, ink, 700, 'left', true)
    text(c, '$' + amount + '.00', 555, y, 42, ink, 700, 'right', true)
    const p = ramp(t, 0.12 + i * 0.77, 0.58)
    c.save()
    c.beginPath()
    c.rect(43, y + 22, 511 * p, 54)
    c.clip()
    text(c, payer, 45, y + 45, 28, '#64492f', 500, 'left', true)
    c.restore()
  })
  c.fillStyle = gold
  c.fillRect(34, 655, 532 * ramp(t, 2.45, 0.66), 101)
  text(c, 'TOTAL', 54, 709, 46, ink, 700, 'left', true)
  text(c, '$156.00', 546, 709, 46, ink, 700, 'right', true)
  c.restore()
  coin(
    c,
    logo,
    968 + 6 * Math.sin(t),
    784 + 12 * Math.sin(t * 1.7),
    94,
    0.36,
    0.65 + 0.53 * Math.cos(t * 1.6),
  )
}

function split(c, t, logo) {
  studio(c, t + 4, 514)
  brand(c, logo, 'DIVVY  /  WEEKEND TRIP')
  const equal = ramp(t, 0.78, 1.42)
  let a = -tau / 4 + 0.15 * Math.sin(t * 1.4)
  friends.forEach(({ paid, colour }, i) => {
    const span = tau * ((paid / 156) * (1 - equal) + equal / 3)
    const offset = (1 - Math.cos(equal * Math.PI * 2)) * 14
    c.save()
    c.translate(510 + Math.cos(a + span / 2) * offset, 594 + Math.sin(a + span / 2) * offset)
    c.beginPath()
    c.arc(0, 0, 274, a + 0.025, a + span - 0.025)
    c.lineWidth = 96
    c.strokeStyle = gradient(c, -90, -274, 180, 548, [colour, colour, colour + 'c0'])
    c.stroke()
    c.rotate(a + span / 2)
    c.translate(274, 0)
    c.rotate(-a - span / 2)
    text(c, friends[i].name[0], 0, 0, 46, ink, 800, 'center')
    c.restore()
    a += span
  })

  const each = equal > 0.5
  c.save()
  c.globalAlpha = Math.abs(2 * equal - 1)
  text(c, each ? '$52' : '$156', 510, 555, 130, paper, 800, 'center')
  text(c, each ? 'each' : 'paid', 510, 692, 55, gold, 650, 'center')
  c.restore()

  text(c, 'Split equally', 935, 288, 133, paper, 800)
  const col = [949, 1492, 1756]
  ;['FRIEND', 'PAID', 'SHARE'].forEach((value, i) =>
    text(c, value, col[i], 464, 34, '#f3dbb7', 500, i ? 'right' : 'left', true),
  )
  friends.forEach(({ name, paid }, i) => {
    const y = 586 + 137 * i
    line(c, col[0], y - 70, col[2], y - 70, '#ffefce40')
    person(c, i, col[0] + 39, y, 39)
    text(c, name, col[0] + 112, y, 56, paper)
    text(c, '$' + paid, col[1], y, 57, paper, 650, 'right')
    const p = ramp(t, 1.74 + i * 0.27, 0.52)
    c.save()
    c.globalAlpha = p
    text(c, '$52', col[2], y + 25 * (1 - p), 61, gold, 800, 'right')
    c.restore()
  })
}

function settlement(c, t, logo) {
  studio(c, t + 8, 1360)
  brand(c, logo, 'DIVVY  /  WEEKEND TRIP')
  const transferDuration = 0.58
  const transfers = friends.slice(1).map(({ paid }, i) => ({
    amount: 52 - paid,
    start: 0.39 + 1.12 * i,
  }))
  const due = transfers.reduce(
    (balance, { amount, start }) => balance + (t < start + transferDuration ? amount : 0),
    0,
  )
  text(c, 'Trip balance', 137, 381, 103, paper, 750)
  text(c, '$' + due, 124, 615, 249, gold, 800)
  text(c, due ? 'to settle' : 'All settled', 145, 779, 79, paper)

  transfers.forEach(({ amount, start }, i) => {
    const index = i + 1
    const p = ramp(t, start, transferDuration)
    const paid = ramp(t, start + transferDuration, 0.2)
    const y = index === 1 ? 353 : 736
    const x = 908
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.roundRect(-55, -171, 925, 327, 36)
    c.fillStyle = gradient(c, 0, -170, 825, 327, ['#fffefa', '#f8f2e5'])
    c.shadowColor = '#160b0560'
    c.shadowBlur = 39
    c.shadowOffsetY = 19
    c.fill()
    c.shadowColor = 'transparent'
    text(c, '$' + amount, 0, -83, 87, ink, 800)
    if (paid > 0) {
      c.save()
      c.globalAlpha = paid
      text(c, 'Settled', 817, -85, 49, '#137551', 800, 'right')
      line(c, 580, -86, 593, -72, '#137551', 7)
      line(c, 590, -72, 618, -103, '#137551', 7)
      c.restore()
    }
    person(c, index, 51, 61, 50)
    person(c, 0, 765, 61, 50)
    text(c, friends[index].name, 128, 61, 52, ink)
    text(c, 'Maya', 689, 61, 52, ink, 700, 'right')
    line(c, 298, 61, 520, 61, '#a08d74', 5)
    line(c, 520, 62, 497, 40, '#a08d74', 5)
    line(c, 520, 60, 497, 82, '#a08d74', 5)
    if (paid < 1) {
      c.globalAlpha = 1 - paid
      coin(c, logo, 325 + 184 * p, 61 - 34 * Math.sin(Math.PI * p), 43, -0.2, 0.34)
    }
    c.restore()
  })
}

export function draw(ctx, scene, t, logo) {
  ctx.save()
  ;[trip, split, settlement][scene](ctx, t, logo)
  ctx.restore()
}
