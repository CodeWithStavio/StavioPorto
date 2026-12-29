// Vector details from the dashboard reports, on a 960 x 540 design grid.
let c
const white = '#fff',
  gray = '#bbb6bf',
  red = '#ff5755',
  yellow = '#ffc442',
  ink = '#10193c',
  blue = '#2533db',
  green = '#018676'
const pi = Math.PI
function ease(t, start = 0, duration = 0.65) {
  const p = Math.max(0, Math.min(1, (t - start) / duration))
  return p * p * (3 - 2 * p)
}
function group(fn, opacity = 1) {
  c.save()
  c.globalAlpha *= opacity
  fn()
  c.restore()
}
function rect(x, y, w, h, color, r = 0) {
  c.fillStyle = color
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}
function gradient(x, y, x2, y2, a, b) {
  const g = c.createLinearGradient(x, y, x2, y2)
  g.addColorStop(0, a)
  g.addColorStop(1, b)
  return g
}
function label(str, x, y, size, color = white, align = 'left', weight = 750) {
  c.fillStyle = color
  c.font = weight + ' ' + size + 'px Manrope,Arial'
  c.textAlign = align
  c.letterSpacing = -0.035 * size + 'px'
  c.fillText(str, x, y)
}
function stroke(color, width) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
function arc(x, y, r, start, sweep, width, color) {
  c.beginPath()
  c.arc(x, y, r, start, start + sweep)
  stroke(color, width)
}
function dot(x, y, r, col) {
  c.fillStyle = col
  c.beginPath()
  c.arc(x, y, r, 0, 2 * pi)
  c.fill()
}
function line(x, y, x2, y2, width, color) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x2, y2)
  stroke(color, width)
}
function rings(scene, t) {
  rect(0, 0, 960, 540, gradient(0, 500, 950, 0, '#0f0d10', '#361216'))
  for (let i = 0; i < 4; i++) arc(854, -199, 255 + i * 41, 0, 2 * pi, 1, '#ff848226')
  label(['Revenue mix', 'Peak hours', 'Profit and loss'][scene], 55, 94, 58)
  label(['1 – 24 Dec', 'Bookings', '18 – 24 Dec'][scene], 902, 88, 28, '#ffaaa2', 'right')
  if (scene === 0) {
    const data = [
      [18, 55, 22],
      [55, 0, 20],
      [37, 55, 28],
      [55, 55, 26],
      [55, 0, 26],
      [18, 110, 18],
      [55, 110, 32],
      [37, 0, 23],
      [37, 55, 26],
      [37, 55, 28],
      [73, 0, 21],
      [55, 55, 15],
      [37, 55, 25],
      [73, 0, 30],
      [92, 55, 25],
      [55, 55, 33],
      [73, 0, 33],
      [55, 55, 24],
      [18, 55, 28],
      [92, 55, 24],
      [18, 165, 0],
      [98, 0, 0],
      [0, 9, 0],
    ]
    const colors = [red, white, '#969099']
    for (let j = 0; j < 4; j++) line(56, 386 - j * 78, 541, 386 - j * 78, 1, '#fff3')
    data.forEach((v, i) => {
      let y = 386
      const p = 0.22 + 0.78 * ease(t, 0.035 * i, 0.91)
      v.forEach((a, k) => {
        let h = a * p * 1.25
        y -= h
        if (h > 0) rect(56 + i * 20.3, y, 16, h, colors[k])
      })
    })
    ;['1 Dec', '12 Dec', '24 Dec'].forEach((a, i) =>
      label(a, 56 + i * 242, 426, 24, gray, ['left', 'center', 'right'][i]),
    )
    const p = 0.18 + 0.82 * ease(t, 0.14, 1.63)
    let at = -pi * 0.85
    ;[0.423, 0.39, 0.187].forEach((v, i) => {
      const sweep = v * p * 2 * pi
      arc(739, 271, 122, at, sweep - 0.035, 38, colors[i])
      at += sweep
    })
    group(() => label('42.3%', 739, 285, 45, red, 'center'), ease(p, 0.52, 0.45))
    ;['Memberships', 'Training', 'Rings earnings'].forEach((a, i) => {
      const x = [68, 371, 603][i]
      dot(x, 480, 9, colors[i])
      label(a, x + 20, 489, 27)
    })
  } else if (scene === 1) {
    const focus = ease(t, 0.75, 0.78)
    const data = [
      [6, 0, 9, 0, 1, 0, 1],
      [],
      [],
      [],
      [],
      [0, 0, 0, 8, 0, 0, 0, 1, 0, 0, 0, 7],
      [0, 5, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 14],
    ]
    ;['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach((d, j) => {
      let y = 158 + 49 * j
      label(d, 52, y + 30, 23, j === 6 ? white : gray)
      for (let i = 0; i < 13; i++) {
        const x = 117 + i * 38,
          v = data[j][i],
          peak = i === 12 && j === 6
        group(
          () => {
            rect(x, y, 34, 44, v ? (peak ? red : '#9c3538') : '#ffffff15', 5)
            if (v) label(v, x + 17, y + 29, 20, white, 'center')
          },
          peak ? 1 : 1 - 0.63 * focus,
        )
        if (!j && !(i % 3))
          label(['6a', '9a', '12p', '3p', '6p'][i / 3], x + 17, 143, 20, gray, 'center')
      }
    })
    const x = 117 + 12 * 38
    rect(116 + 456 * ease(t, 0, 1.24), 155, 38, 347, '#ffcbc522', 6)
    group(() => {
      rect(x - 4, 448, 42, 52, white, 8)
      rect(x - 1, 451, 36, 46, red, 6)
      label('14', x + 17, 481, 21, white, 'center')
      c.translate(0, 18 * (1 - focus))
      label('Saturday', 653, 218, 49)
      label('6 PM', 650, 305, 84, red)
      line(653, 341, 903, 341, 1, '#fff5')
      label('14 bookings', 653, 400, 41)
    }, focus)
  } else {
    const p = ease(t, 0.45, 1.36)
    label('Net profit', 53, 171, 31, gray)
    group(() => label('SAR 7,028.17', 54, 241, 61), 0.3 + 0.7 * p)
    ;['Revenue', 'Expenses', 'Profit'].forEach((a, i) => {
      const x = 62 + i * 175
      dot(x, 279, 7, ['#3dd2ab', red, '#649dff'][i])
      label(a, x + 15, 287, 22)
    })
    const values = [
      [1460, 224],
      [1110, 203],
      [1870, 152],
      [2000, 0],
      [1070, 0],
      [97.17, 0],
      [0, 0],
    ]
    values.forEach(([a, b], i) => {
      const x = 54 + 73 * i
      ;[a, b, a - b].forEach((n, j) =>
        rect(
          x + 19 * j,
          446 - n * 0.068 * ease(t, i * 0.14, 0.83),
          16,
          n * 0.068 * ease(t, i * 0.14, 0.83),
          ['#3dd2ab', red, '#649dff'][j],
        ),
      )
      label(i + 18, x + 27, 481, 22, gray, 'center')
    })
    label('Expenses', 610, 171, 31, gray)
    label('SAR 579', 610, 238, 53)
    ;['Marketing', 'Other', 'Utilities'].forEach((a, i) => {
      const y = 298 + i * 77
      const n = [224, 203, 152][i]
      label(a, 610, y, 27)
      label(n, 898, y, 27, white, 'right')
      rect(610, y + 17, 288, 11, '#ffffff25', 5)
      rect(
        610,
        y + 17,
        ((288 * n) / 224) * ease(t, 0.72 + i * 0.2, 0.87),
        11,
        ['#fe619c', gray, '#ffac34'][i],
        5,
      )
    })
  }
}
export function draw(context, slug, time) {
  c = context
  const [render, accent] =
    slug === 'rings-crm' ? [rings, red] : slug === 'two-connect' ? [two, blue] : [ee, yellow]
  const starts = [0, 3.2, 7.2, 11.98],
    scene = time < 3.2 ? 0 : time < 7.2 ? 1 : 2
  const p = ease(time, starts[scene + 1] - (scene === 2 ? 0.54 : 0.44), scene === 2 ? 0.54 : 0.44)
  if (render === two) {
    // A sliding detail drawer follows the direction of the report.
    const sign = scene === 1 ? -1 : 1
    group(() => {
      c.translate(-45 * sign * p, 0)
      render(scene, time - starts[scene])
    })
    if (p) {
      group(() => {
        c.translate(sign * 960 * (1 - p), 0)
        render((scene + 1) % 3, 0)
      })
    }
    return
  }
  group(() => {
    c.translate(0, -32 * p)
    render(scene, time - starts[scene])
  })
  if (p) {
    const edge = 540 - 560 * p
    group(() => {
      c.beginPath()
      c.rect(0, edge, 960, 560)
      c.clip()
      c.translate(0, 42 * (1 - p))
      render((scene + 1) % 3, 0)
    })
    rect(0, edge, 960, 16, accent)
  }
}
function gauge(x, y, p) {
  group(() => {
    c.translate(x, y)
    rect(0, 0, 410, 343, white, 23)
    label('Sales order sync rate', 28, 53, 28, ink)
    for (let j = 0; j <= 36; j++) {
      let a = pi + (pi * j) / 36
      let r = j % 6 === 0 ? 161 : 155
      line(
        205 + 145 * Math.cos(a),
        244 + 145 * Math.sin(a),
        205 + r * Math.cos(a),
        244 + r * Math.sin(a),
        2,
        '#b3bed4',
      )
    }
    c.lineCap = 'round'
    arc(205, 244, 125, pi, pi, 24, '#e1e7f2')
    arc(205, 244, 125, pi, p * pi * 0.9796, 24, gradient(70, 0, 330, 0, blue, green))
    group(() => label('97.96%', 205, 245, 48, ink, 'center'), ease(p, 0.38, 0.55))
    label('4,359 of 4,450', 205, 309, 27, '#445276', 'center', 650)
  })
}
function two(scene, t) {
  rect(0, 0, 960, 540, gradient(0, 0, 960, 540, '#101844', '#1a2cbb'))
  for (let i = 0; i < 11; i++) line(310 + i * 50, 540, 620 + i * 50, 0, 1, '#ffffff14')
  if (scene === 0) {
    label('Two Connect', 55, 101, 63)
    label('Weekly report', 902, 96, 36, white, 'right')
    gauge(54, 149, 0.24 + 0.76 * ease(t, 0.04, 1.3))
    rect(490, 149, 416, 343, white, 23)
    label('Daily orders', 518, 201, 30, ink)
    label('4,534', 518, 273, 56, ink)
    for (let i = 0; i < 3; i++) line(518, 307 + i * 58, 875, 307 + i * 58, 1, '#d7dfee')
    group(() => {
      c.beginPath()
      c.rect(517, 273, 365 * (0.2 + 0.8 * ease(t, 0.18, 1.79)), 172)
      c.clip()
      const y = [397, 353, 368, 330, 352, 294, 310]
      c.beginPath()
      c.moveTo(522, y[0])
      y.slice(1).forEach((v, i) => {
        const x = 522 + i * 58
        c.bezierCurveTo(x + 20, y[i], x + 38, v, x + 58, v)
      })
      stroke(blue, 6)
      c.lineTo(870, 425)
      c.lineTo(522, 425)
      c.fillStyle = gradient(0, 286, 0, 425, '#504afa55', '#4d47ff06')
      c.fill()
      y.forEach((v, i) => {
        dot(522 + i * 58, v, 7, white)
        dot(522 + i * 58, v, 5, green)
      })
    })
    label('18 Dec', 517, 465, 23, ink)
    label('24 Dec', 876, 465, 23, ink, 'right')
  } else if (scene === 1) {
    label('Order journey', 54, 96, 57)
    label('ZID-72654', 905, 88, 32, '#c1d9ff', 'right')
    rect(54, 139, 852, 350, white, 22)
    line(111, 207, 111, 312, 4, '#d4d8ea')
    line(111, 207, 111, 207 + 105 * ease(t, 0.07, 0.87), 4, blue)
    dot(111, 207, 11, blue)
    label('Received', 155, 221, 36, ink)
    label('14:13', 862, 219, 31, '#4e5974', 'right')
    const p = ease(t, 0.53, 0.58),
      q = ease(t, 1.11, 0.61)
    group(() => {
      rect(136, 260, 737, 197, '#ffedf0', 15)
      dot(111, 310, 13, '#dc2449')
      label('Sync failed', 164, 325, 42, '#ba1737')
      label('14:15', 847, 319, 31, '#a81c37', 'right')
    }, p)
    group(() => {
      c.translate(0, 16 * (1 - q))
      label('NetSuite could not find this SKU', 165, 374, 30, ink)
      label('LAMP-042', 163, 435, 49, ink)
    }, q)
  } else {
    label('Item mapping', 54, 96, 57)
    label('ZID-72654', 905, 88, 32, '#c1d9ff', 'right')
    rect(54, 139, 852, 350, white, 22)
    label('Store SKU', 100, 212, 30, '#4e5974')
    label('LAMP-042', 100, 278, 51, ink)
    label('NetSuite item', 541, 212, 30, '#4e5974')
    const p = ease(t, 0.2, 0.75)
    line(390, 258, 390 + p * 103, 258, 4, blue)
    dot(390 + p * 103, 258, 7, blue)
    group(() => label('No match', 541, 278, 51, '#ba1737'), p)
    group(() => {
      c.translate(0, 12 * (1 - ease(t, 0.95, 0.6)))
      rect(94, 327, 772, 120, '#edf0ff', 14)
      label('Retry blocked', 123, 376, 34, blue)
      label('Link the SKU before retrying the invoice.', 123, 419, 29, ink, 'left', 600)
    }, ease(t, 0.95, 0.6))
  }
}
function ee(scene, t) {
  const mint = '#87edd8',
    pale = '#b9d1da'
  rect(0, 0, 960, 540, gradient(0, 0, 938, 540, '#0c1b2b', '#103641'))
  for (let i = 0; i < 5; i++) arc(875, 520, 129 + i * 35, 0, 2 * pi, 2, '#9bdeed10')
  label(['Class schedule', 'Staff requests', 'Conversation Club'][scene], 55, 91, 54)
  label('Excellent English', 905, 81, 25, yellow, 'right')
  if (scene === 0) {
    const days = [
      [
        ['Business English', '5:30 AM', 1],
        ['Creative Writing', '10:00 AM', 4],
      ],
      [
        ['Creative Writing', '5:30 AM', 4],
        ['Conversation Club', '10:00 AM', 7],
      ],
      [
        ['Conversation Club', '5:30 AM', 7],
        ['Business English', '8:30 AM', 1],
      ],
    ]
    const day = ease(t, 0.51, 0.5) + ease(t, 1.52, 0.5)
    rect(54 + 123 * day, 142, 112, 65, yellow, 14)
    ;['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach((d, i) =>
      label(d, 110 + 123 * i, 185, 29, Math.abs(i - day) < 0.5 ? ink : pale, 'center'),
    )
    group(() => {
      c.beginPath()
      c.rect(51, 235, 858, 260)
      c.clip()
      days.forEach((list, j) =>
        list.forEach(([name, time, studio], i) => {
          const x = 54 + 435 * i + 875 * (j - day)
          rect(x, 238, 416, 244, '#164548', 17)
          rect(x, 258, 6, 204, mint, 4)
          label(time, x + 27, 305, 34, mint)
          label(name, x + 27, 379, 37)
          label('Studio ' + studio, x + 27, 444, 30, pale)
        }),
      )
    })
  } else if (scene === 1) {
    const p = ease(t, 0.52, 0.85),
      q = ease(t, 1.42, 0.51)
    label('Forwarded', 55, 163, 32, yellow)
    label((q > 0.5 ? '3' : '2') + ' awaiting review', 904, 162, 28, pale, 'right')
    ;['Review placement test', 'Confirm winter course', 'Approve registration'].forEach(
      (name, i) => {
        const active = i === 2
        const y = 191 + i * 104 + (active ? 92 * (1 - p) : 0)
        group(
          () => {
            rect(55, y, 850, 91, active && q > 0.5 ? '#133f40' : '#1c3446', 14)
            label(name, 82, y + 58, 32)
            const x = 873
            if (active) {
              group(() => {
                rect(489, y + 14, 245, 63, mint, 10)
                line(511, y + 45, 521, y + 56, 4, ink)
                line(521, y + 56, 541, y + 34, 4, ink)
                label('Forwarded', 711, y + 56, 30, ink, 'right')
              }, q)
            }
            label('Review', x, y + 57, 28, pale, 'right')
          },
          active ? p : 1,
        )
      },
    )
  } else {
    const progress = ease(t, 0.06, 1.32),
      payment = ease(t, 0.83, 1.09)
    ;[
      ['Course progress', 7 / 12, progress, yellow, '7 of 12 sessions'],
      ['Fees paid', 0.75, payment, mint, 'AED 4,500 of 6,000'],
    ].forEach(([name, value, p, color, detail], i) => {
      const y = 198 + i * 175
      label(name, 54, y, 36)
      group(
        () => label(Math.round(100 * value) + '%', 905, y, 55, color, 'right'),
        ease(p, 0.36, 0.6),
      )
      rect(55, y + 25, 849, 23, '#ffffff25', 12)
      rect(55, y + 25, 849 * p * value, 23, color, 12)
      group(() => label(detail, 55, y + 98, 30, pale), p)
    })
  }
}
