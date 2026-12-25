// Service at table 08. All motion is sampled from the film clock.
const ink = '#29150f',
  cream = '#fff8e9',
  orange = '#ff963f',
  mint = '#99e5ac'
const menu = [
  ['Cappuccino', 350, 2],
  ['Focaccia', 950, 1],
  ['Lemon tart', 450, 1],
]
const euro = (n) => '€' + (n / 100).toFixed(2)
const sum = menu.reduce((n, [, price, count]) => n + price * count, 0)
const tau = Math.PI * 2
const ramp = (t, start, duration) => Math.min(1, Math.max(0, (t - start) / duration))
function ease(t, start, duration = 0.25) {
  const x = ramp(t, start, duration)
  if (x === 0 || x === 1) return x
  // Invert the x coordinate of cubic-bezier(.23, 1, .32, 1).
  let a = 0,
    b = 1
  for (let i = 0; i < 12; i++) {
    const m = (a + b) / 2
    if (m * (0.69 + m * (-0.42 + m * 0.73)) < x) a = m
    else b = m
  }
  return 1 - (1 - a) ** 3
}

export function draw(ctx, scene, t, logo) {
  const c = ctx
  c.save()
  c.lineCap = c.lineJoin = 'round'
  function group(x, y, angle, scale, draw) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(scale, scale)
    draw()
    c.restore()
  }
  function shadow(blur, x, y, draw) {
    c.save()
    c.shadowColor = '#26080042'
    c.shadowBlur = blur
    c.shadowOffsetX = x
    c.shadowOffsetY = y
    draw()
    c.restore()
  }
  function gradient(grad, colors) {
    colors.forEach((s, i) => grad.addColorStop(i / (colors.length - 1), s))
    return grad
  }
  const linear = (x, y, X, Y, ...colors) => gradient(c.createLinearGradient(x, y, X, Y), colors)
  const radial = (x, y, r, R, ...colors) =>
    gradient(c.createRadialGradient(x, y, r, x, y, R), colors)
  function paint(color, stroke) {
    if (stroke) {
      c.strokeStyle = color
      c.lineWidth = stroke
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  function rect(x, y, w, h, r, color, stroke) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    paint(color, stroke)
  }
  function disc(x, y, r, color, h = r, stroke) {
    c.beginPath()
    c.ellipse(x, y, r, h, 0, 0, tau)
    paint(color, stroke)
  }
  function line(x, y, X, Y, color, width = 2) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(X, Y)
    paint(color, width)
  }
  function label(
    str,
    x,
    y,
    size,
    color = ink,
    weight = 750,
    align = 'left',
    tracking = -0.04,
    mono = false,
  ) {
    c.font =
      weight + ' ' + size + 'px ' + (mono ? '"Courier New", monospace' : 'Manrope, sans-serif')
    c.textAlign = align
    c.textBaseline = 'middle'
    c.letterSpacing = size * tracking + 'px'
    c.fillStyle = color
    c.fillText(str, x, y)
  }
  function check(x, y, r, color) {
    c.beginPath()
    c.moveTo(x - r, y)
    c.lineTo(x - 0.24 * r, y + 0.7 * r)
    c.lineTo(x + r, y - 0.7 * r)
    paint(color, r * 0.32)
  }
  function touch(x, y, at, color) {
    const p = ramp(t, at, 0.55)
    if (!p || p === 1) return
    c.save()
    c.globalAlpha *= (1 - p) ** 2
    disc(x, y, 16 + 74 * p, color, 16 + 74 * p, 6)
    c.restore()
  }
  function action(x, y, w, title, done, at, payment = false) {
    const confirmed = t >= at + (payment ? 1 : 0.12)
    const processing = payment && !confirmed && t >= at + 0.12
    const press = Math.sin(Math.PI * ramp(t, at, 0.16))
    const color = payment && !confirmed ? cream : ink
    group(x + w / 2, y, 0, 1 - 0.04 * press, () => {
      rect(-w / 2, -52, w, 104, 28, confirmed ? mint : payment ? ink : orange)
      label(confirmed ? done : processing ? 'Processing' : title, -30, -1, 39, color, 800, 'center')
      if (confirmed) check(w / 2 - 64, 0, 17, color)
      else if (processing) {
        c.beginPath()
        c.arc(w / 2 - 64, 0, 19, t * 9, t * 9 + 4.7)
        paint(orange, 6)
      } else {
        line(w / 2 - 84, 0, w / 2 - 45, 0, color, 5)
        for (const d of [-1, 1]) line(w / 2 - 62, d * 17, w / 2 - 45, 0, color, 5)
      }
    })
    touch(x + w - 64, y, at, cream)
  }
  const kitchen = scene === 1
  rect(
    0,
    0,
    1920,
    1080,
    0,
    kitchen
      ? radial(1470, 450, 50, 1650, '#9d4928', '#421f14', '#1b0e0b')
      : radial(460 + 50 * t, 190, 0, 1650, '#ffba5d', '#fb7929', '#c9380e'),
  )
  // Angled gingham echoes the cover.
  group(-240, 0, -0.33, 1, () => {
    for (let i = 0; i < 6; i++)
      for (let j = -3; j < 17; j++)
        if ((i + j) % 2 === 0) rect(84 * i, 84 * j, 84, 84, 0, kitchen ? '#ffad680b' : '#fff1bb12')
  })

  function cup(x, y, scale, angle) {
    group(x, y, angle, scale, () => {
      const ceramic = linear(-140, -170, 142, 194, '#ffffff', '#fffef3', '#dbc8ae', '#fffcf4')
      shadow(38 * scale, 21 * scale, 33 * scale, () => disc(0, 0, 218, '#b8a18e'))
      disc(0, -4, 218, ceramic)
      disc(0, -4, 204, '#b68a44', 204, 3)
      disc(0, -4, 198, radial(0, -4, 120, 198, '#d7c6ae', '#fffefa', '#fbf4e3'))
      shadow(16 * scale, 10 * scale, 16 * scale, () => {
        rect(-210, -30, 95, 55, 27, linear(0, -30, 0, 25, '#fffdf8', '#fffcf0', '#aa9277'))
        disc(0, -4, 151, ceramic)
      })
      disc(0, -4, 145, radial(0, -4, 135, 145, '#bfa17e', '#fffffe'))
      disc(0, -4, 134, radial(0, -4, 0, 134, '#ebb36e', '#ac5022', '#8a3515', '#efa653'))
      for (let i = 0; i < 335; i++) {
        const a = i * 2.4,
          r = 126 + 6 * Math.sin(i * 35.6)
        disc(Math.cos(a) * r, Math.sin(a) * r - 4, 0.75 + (i % 4) * 0.42, '#ffe4b68a')
      }
      group(0, -5, 0.47 + 0.035 * Math.sin(t * 2), 1, () => {
        for (let i = 0; i < 7; i++) {
          const y = 81 - 22 * i,
            w = 102 - (i - 2) ** 2 * 4
          for (const side of [-1, 1]) {
            c.beginPath()
            c.moveTo(0, y)
            c.bezierCurveTo(side * w, y - 10, side * w, y - 84, side * w * 0.56, y - 60)
            c.quadraticCurveTo(side * w * 0.64, y - 35, 0, y - 7)
            paint('#fff5d9')
          }
        }
        c.beginPath()
        c.moveTo(-7, -78)
        c.quadraticCurveTo(10, -33, 0, 110)
        c.quadraticCurveTo(2, 0, -7, -78)
        paint(cream)
      })
    })
  }
  function beans(x, y) {
    for (const [dx, dy, angle] of [
      [0, 0, 0.48],
      [55, -34, -0.66],
      [125, -10, 1.5],
      [12, 72, -0.2],
    ]) {
      group(x + dx, y + dy, angle, 1, () => {
        shadow(10, 5, 9, () =>
          disc(0, 0, 21, linear(-18, -15, 17, 15, '#492115', '#974b28', '#321408', '#622913'), 32),
        )
        c.beginPath()
        c.moveTo(-2, -29)
        c.bezierCurveTo(-14, -5, 12, 1, 2, 29)
        paint('#2b1009', 5)
      })
    }
  }
  function paper(h) {
    c.beginPath()
    for (let i = 0; i <= 50; i++) c.lineTo(i * 14, (i % 2) * 13)
    for (let i = 50; i >= 0; i--) c.lineTo(i * 14, h - (i % 2) * 13)
    c.closePath()
    shadow(34, 15, 23, () =>
      paint(linear(0, 0, 0, h, '#e3ceb5', '#fffcf4', '#fffefc', '#fffdf4', '#f4e7d4')),
    )
  }
  function perforation(y) {
    c.setLineDash([12, 12])
    line(48, y, 652, y, '#70503d99', 3)
    c.setLineDash([])
  }

  if (scene === 0) {
    label('AceLounge', 112, 193, 148, ink, 800, 'left', -0.075)
    label('DINING ROOM', 124, 345, 29, ink, 800, 'left', 0.12)
    const sent = t >= 2.87
    for (let i = 0; i < 4; i++) {
      const x = 204 + i * 190
      rect(x - 80, 399, 160, 138, 30, i === 1 ? ink : '#fff1cb70')
      label(['07', '08', '09', '10'][i], x, 448, 55, i === 1 ? cream : ink, 800, 'center')
      label(
        ['Kitchen', sent ? 'Kitchen' : 'Open', 'Vacant', 'Served'][i],
        x,
        502,
        25,
        i === 1 ? orange : ink,
        750,
        'center',
      )
    }
    cup(463 + 7 * t, 804 - 4 * t, 1.02, -0.68 + t * 0.045)
    beans(730, 748)
    group(975, 93 - 4 * t, 0, 1, () => {
      shadow(42, 16, 26, () => rect(0, 0, 820, 852, 56, '#180c09'))
      rect(6, 6, 808, 840, 51, linear(0, 0, 550, 850, '#43251c', '#22130e'))
      rect(8, 8, 804, 836, 49, '#fff5e525', 2)
      label('Table 08', 55, 98, 74, cream, 800)
      disc(588, 100, 8, sent ? mint : orange)
      label(sent ? 'In kitchen' : 'Open', 614, 98, 32, sent ? mint : orange, 750)
      const add = t >= 1.05
      const lift = ease(t, 1.05)
      menu.forEach(([name, price, count], i) => {
        const y = 229 + i * 119
        line(55, y - 59, 765, y - 59, '#f8ddc92e')
        label(name, 55, y - 15, 37, cream)
        label(euro(price) + ' each', 55, y + 26, 25, '#e0bdab', 550)
        const n = !add && !i ? 1 : count
        const locked = ease(t, 2.87 + i * 0.06)
        c.save()
        c.globalAlpha *= 1 - locked
        rect(382, y - 35, 194, 70, 35, '#fff2db17')
        label('−', 419, y, 37, cream, 600, 'center')
        const shift = !i && add ? 12 * (1 - lift) : 0
        disc(539, y, 29, !i && t >= 0.93 && t < 1.16 ? orange : '#fff2db1c')
        line(528, y, 550, y, cream, 4)
        line(539, y - 11, 539, y + 11, cream, 4)
        c.restore()
        label(n, 479 + 35 * locked, y + shift, 35, cream, 800, 'center')
        if (locked) {
          c.save()
          c.globalAlpha *= locked
          label('×', 449 + 35 * locked, y, 35, cream, 600, 'center')
          c.restore()
        }
        label(euro(price * n), 765, y + shift, 38, cream, 800, 'right')
      })
      touch(539, 229, 0.93, orange)
      line(55, 540, 765, 540, '#f8ddc955')
      label('Total', 55, 614, 43, cream)
      label(
        euro(add ? sum : sum - menu[0][1]),
        765,
        614 + (add ? 14 * (1 - lift) : 0),
        62,
        cream,
        800,
        'right',
      )
      action(50, 745, 720, 'Send to kitchen', 'Sent to kitchen', 2.75)
    })
  }
  if (kitchen) {
    const served = t >= 2.92
    label('ACE LOUNGE', 125, 139, 33, orange, 800, 'left', 0.12)
    label('Kitchen', 110, 291, 175, cream, 800, 'left', -0.075)
    label('Live queue', 125, 459, 40, cream)
    label(served ? '1 ticket' : '2 tickets', 843, 459, 35, orange, 700, 'right')
    line(125, 517, 843, 517, '#fbeace44')
    for (let i = 0; i < 2; i++) {
      const row = i ? ease(t, 2.92, 0.48) : 0
      if (row === 1) continue
      group(125 + row * 95, 580 + i * 128, 0, 1, () => {
        c.globalAlpha *= 1 - row
        if (i) rect(-16, -60, 752, 120, 26, orange)
        label(i ? '08' : '07', 14, 0, 62, i ? ink : cream, 800)
        label(i ? '4 items' : '2 items', 170, 0, 39, i ? ink : cream, 650)
        label(i ? '#014' : '#013', 691, 0, 42, i ? ink : cream, 700, 'right', 0, true)
      })
    }
    action(114, 829, 736, 'Mark served', 'Table 08 served', 2.8)
    // The light hits the metal rail as the kitchen ticket settles.
    group(1041, 106, 0.032 - 0.066 * Math.exp(-1.1 * t) * Math.cos(5 * t), 1, () => {
      paper(824)
      label('TABLE', 48, 129, 36, ink, 750, 'left', 0.11)
      label('08', 44, 250, 162, ink, 800)
      label('#014', 648, 200, 66, ink, 700, 'right', 0, true)
      perforation(359)
      menu.forEach(([name, , count], i) => {
        const y = 449 + 125 * i
        const progress = ease(t, 0.55 + i * 0.78)
        label(count + '×', 45, y, 48, ink, 700, 'left', 0, true)
        label(name, 141, y, 49, ink, 750)
        rect(592, y - 28, 56, 56, 12, '#a48976', 3)
        if (progress) {
          c.save()
          c.globalAlpha *= progress
          rect(591, y - 29, 58, 58, 12, '#206448')
          check(620, y + 9 * (1 - progress), 16, cream)
          c.restore()
          line(136, y, 136 + progress * c.measureText(name).width, y, ink, 4)
        }
      })
    })
    shadow(20, 0, 13, () =>
      rect(
        965,
        66,
        866,
        95,
        20,
        linear(0, 66, 0, 161, '#613d25', '#ffedca', '#c09465', '#755139', '#f7d8a1', '#76441f'),
      ),
    )
    for (const x of [1004, 1792]) {
      disc(x, 115, 15, '#523826')
      disc(x, 113, 12, '#edc591')
      line(x - 6, 119, x + 6, 107, '#614327', 4)
    }
    const glint = 965 + ramp(t, 0.1, 2.8) * 866
    rect(
      965,
      66,
      866,
      95,
      20,
      linear(glint - 180, 90, glint + 180, 140, '#ffffff00', '#ffffff60', '#ffffff00'),
    )
  }

  if (scene === 2) {
    label('TABLE 08    /    #014', 126, 137, 34, ink, 800, 'left', 0.1)
    label(euro(sum), 100, 308, 201, ink, 800, 'left', -0.08)
    action(124, 516, 693, 'Take payment', 'Paid in full', 1.33, true)
    cup(591 - 8 * t, 831 - t * 4, 1.01, 0.54 - 0.035 * t)
    beans(154, 798)
    const impact = Math.sin(Math.PI * ramp(t, 2.49, 0.16))
    group(1374, 483 - 6 * t + 5 * impact, 0.077 - 0.007 * t, 1, () => {
      c.translate(-350, -437)
      paper(874)
      c.drawImage(logo, 299, 43, 102, 117)
      label('ACE LOUNGE', 350, 205, 56, ink, 700, 'center', 0.01, true)
      label('TABLE 08', 53, 280, 34, ink, 700, 'left', 0, true)
      label('#014', 647, 280, 34, ink, 700, 'right', 0, true)
      perforation(331)
      menu.forEach(([name, price, count], i) => {
        const y = 392 + i * 71
        label(count + '  ' + name, 52, y, 38, ink, 600, 'left', -0.02, true)
        label(euro(price * count), 648, y, 38, ink, 600, 'right', -0.02, true)
      })
      perforation(598)
      label('TOTAL', 52, 650, 52, ink, 700, 'left', 0, true)
      label(euro(sum), 648, 650, 52, ink, 700, 'right', 0, true)
      const stamp = ease(t, 2.46, 0.25)
      for (let x = 56, i = 1; x < 294; i++) {
        const width = ((i * 13) % 7) + 2
        rect(x, 749, width, 64, 0, ink)
        x += width + 2 + (i % 4)
      }
      if (stamp)
        group(482, 762, -0.16, 0.94 + 0.26 * (1 - stamp), () => {
          c.globalAlpha *= stamp
          rect(-158, -57, 316, 114, 13, '#fffaea')
          rect(-152, -51, 304, 102, 10, '#146144', 7)
          label('PAID', 3, 0, 79, '#146144', 800, 'center', 0.1, true)
        })
    })
  }
  c.restore()
}
