const ink = '#101d43',
  muted = '#53658b',
  blue = '#244aff',
  green = '#00745c'
const tau = 2 * Math.PI
const returnStart = 1.58
const returnDuration = 0.62
const clamp = (x) => Math.max(0, Math.min(1, x))
function slide(t, start, duration) {
  const x = clamp((t - start) / duration)
  // Invert the horizontal component of the motion curve.
  let a = 0,
    b = 1
  for (let i = 0; i < 16; i++) {
    const s = (a + b) / 2
    if (3 * s * (1 - s) * (0.77 * (1 - s) + 0.175 * s) + s ** 3 < x) a = s
    else b = s
  }
  return a * a * (3 - 2 * a)
}

export function draw(ctx, scene, t, logo) {
  const c = ctx
  c.save()
  c.lineCap = c.lineJoin = 'round'
  function grad(x, y, X, Y, ...colors) {
    const g = c.createLinearGradient(x, y, X, Y)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  function box(x, y, w, h, r, fill, edge, width = 1) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    paint(fill, edge, width)
  }
  function paint(fill, edge, width, p) {
    if (fill) {
      c.fillStyle = fill
      p ? c.fill(p) : c.fill()
    }
    if (edge) {
      c.strokeStyle = edge
      c.lineWidth = width
      p ? c.stroke(p) : c.stroke()
    }
  }
  function path(d, fill, edge, width = 1) {
    paint(fill, edge, width, new Path2D(d))
  }
  function dot(x, y, r, fill, edge, width) {
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    paint(fill, edge, width)
  }
  function label(s, x, y, size, weight = 750, color = ink, align = 'left', spacing = -0.04) {
    c.font = weight + ' ' + size + 'px Manrope, sans-serif'
    c.textAlign = align
    c.textBaseline = 'alphabetic'
    c.letterSpacing = spacing * size + 'px'
    c.fillStyle = color
    c.fillText(s, x, y)
  }
  function local(x, y, scale, angle, fn) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(scale, scale)
    fn()
    c.restore()
  }
  function shade(blur = 50, dy = 25, alpha = 0.27) {
    c.shadowColor = 'rgba(9,32,104,' + alpha + ')'
    c.shadowBlur = blur
    c.shadowOffsetY = dy
  }
  function panel(x, y, w, h, fn) {
    local(x, y, 1, 0, () => {
      c.save()
      shade(76, 38, 0.22)
      box(0, 0, w, h, 48, grad(0, 0, w, h, '#fff', '#f4f8ff'), '#ffffff', 3)
      c.restore()
      fn()
    })
  }
  function tick(x, y, color, scale = 1) {
    local(x, y, scale, 0, () => path('M-12 0l8 8 16-17', null, color, 5))
  }
  function pulse(x, y, start, color) {
    const p = clamp((t - start) / 0.64)
    if (p === 0 || p === 1) return
    c.save()
    c.globalAlpha *= 1 - p
    dot(x, y, 13 + 63 * p, null, color, 5)
    dot(x, y, 12, color, 'white', 4)
    c.restore()
  }
  function title(s, x, y, size, eyebrow) {
    for (let i = 0; i < 3; i++)
      local(x + 10 + 15 * i, y - size * 0.99, 1, 0.32, () => box(-5, -14, 10, 28, 2, blue))
    label(eyebrow, x + 68, y - size * 0.99 + 10, 29, 800, ink, 'left', 0.08)
    label(s, x - 9, y, size, 800, ink, 'left', -0.072)
  }

  // The wheel rotation follows distance travelled along the lane.
  function sedan(x, y, scale, distance) {
    local(x, y, scale, 0, () => {
      c.save()
      shade(23, 8, 0.5)
      c.beginPath()
      c.ellipse(383, 207, 362, 13, 0, 0, tau)
      paint('#10256277')
      c.restore()
      path('M17 139L742 126 732 178 653 190 96 190 17 166Z', '#080f24')
      const body = grad(
        0,
        0,
        0,
        189,
        '#e4faff',
        '#426fff',
        '#1532d0',
        '#769fff',
        '#1b42ed',
        '#112b99',
        '#264af4',
        '#071555',
      )
      const shell =
        'M10 96 L17 80 Q92 73 142 47 Q232 -1 342 5 Q403 7 459 39 L541 83 Q668 91 725 117 L751 146 L748 178 L758 184 L679 188 C692 86 531 83 553 190 L196 190 C205 89 55 89 70 180 L16 169 Q-1 157 6 132 L14 121Z'
      path(shell, body, '#102d9a', 2)
      c.save()
      c.clip(new Path2D(shell))
      const highlight = (scene === 0 ? t : t + 0.7) * 280 - 200
      c.fillStyle = grad(
        highlight - 115,
        45,
        highlight + 116,
        103,
        '#ffffff00',
        '#ffffff52',
        '#ffffff00',
      )
      c.fillRect(0, 0, 760, 190)
      c.restore()
      path(
        'M105 77 Q231 -1 344 14 Q397 16 450 46 L513 83 L213 80Z',
        grad(0, 6, 0, 83, '#a1c9ff', '#324777', '#0e1930'),
        '#bfdcff',
        3,
      )
      path('M145 73 Q201 40 242 32 L203 76Z M361 18 Q416 26 493 79 L440 79Z', '#c6ddff37')
      path('M300 15 L317 14 L308 80 L289 80Z M180 44 L185 42 L162 79 L155 77Z', '#0a152f')
      path(
        'M11 92 Q115 81 222 94 L518 95 Q610 91 713 114 Q588 94 501 102 L232 108 Q171 99 11 96',
        '#e1f4ff99',
      )
      path(
        'M18 127 Q105 87 209 131 L517 130 Q574 95 643 115 Q561 101 539 171 L198 171 Q178 87 18 127',
        '#06197555',
      )
      path('M200 178 L541 153 L536 177 Z', '#638cff')
      path(
        'M164 81 Q138 100 170 120 L211 176 L512 176 Q544 101 504 84 M298 82 Q288 124 302 174',
        null,
        '#071c6990',
        1.8,
      )
      for (const X of [197, 334]) box(X, 104, 34, 5, 2, '#0e2791', '#91bdff', 1)
      path(
        'M499 81L485 90 455 85Q449 68 470 68L493 72Z',
        grad(0, 68, 0, 89, '#a0dcff', '#2555f4', '#08152f'),
      )
      path('M15 90L82 95 51 108 11 104Z', '#9a124d')
      path('M15 93L65 97 23 99Z', '#ff694f')
      path('M658 112 L726 119 745 141 700 133Z', '#071531')
      path('M677 117 L727 123 736 134 701 127Z', '#ecffff')
      if (scene === 1) {
        const flash =
          Math.exp(-(((t - 2.22) / 0.095) ** 2)) + Math.exp(-(((t - 2.56) / 0.095) ** 2))
        c.save()
        c.globalAlpha = flash
        const flare = c.createRadialGradient(724, 128, 4, 724, 128, 91)
        flare.addColorStop(0, '#fff')
        flare.addColorStop(0.3, '#ecffffbf')
        flare.addColorStop(1, '#e1ffff00')
        dot(724, 128, 91, flare)
        c.shadowBlur = 20
        c.shadowColor = '#ff7733'
        path('M15 93L65 97 23 99Z', '#ffbf6e', '#ffad3d', 5)
        c.restore()
      }
      path('M688 154 L748 147 748 176 704 178Z M20 148L58 151 52 166 28 161Z', '#081429')
      path('M693 180 L751 176 M197 184 H548', null, '#7cbaff', 3)
      for (const X of [133, 616])
        local(X, 164, 1, distance / 53, () => {
          dot(0, 0, 54, grad(-42, -39, 36, 53, '#344064', '#060b19', '#182035', '#090c19'))
          dot(0, 0, 41, '#0e1730', '#a0b7da', 3)
          dot(0, 0, 31, '#334465', '#667b9f', 2)
          for (let i = 0; i < 10; i++)
            local(0, 0, 1, (i * tau) / 10, () => {
              path('M-6 0 L-5 -39 L5 -39 L2 -29 L5 0Z', '#8197ba')
              path('M-6 0 L-5 -39 L1 -39Z', '#eff9ff')
            })
          dot(0, 0, 12, '#233254', '#b5d3ff', 2)
          dot(0, 0, 5, '#c7ddff')
        })
    })
  }

  function timetable() {
    const shift = slide(t, 1.92, 0.76)
    const free = shift > 0.52
    const color = free ? green : '#b6273b'
    panel(926, 145, 880, 770, () => {
      label('Fleet schedule', 50, 104, 57)
      label('Terminal 1', 830, 101, 32, 700, muted, 'right')
      box(50, 148, 780, 2, 1, '#dbe3f4')
      const X = 267,
        step = 90
      for (let i = 0; i <= 6; i++)
        label(String(8 + i * 2).padStart(2, '0'), X + i * step, 221, 30, 700, muted, 'center')
      const rows = [
        ['Sedan 07', 1, 2],
        ['SUV 12', 0, 4],
        ['Compact 23', 3],
      ]
      rows.forEach(([name, ...busy], r) => {
        const y = 256 + r * 105
        label(name, 50, y + 51, 33, 800, r === 0 ? blue : ink)
        for (let j = 0; j < 6; j++) {
          const x = X + j * step + 4
          box(x, y, step - 8, 78, 13, busy.includes(j) ? '#7383a3' : '#dee7f7')
          if (busy.includes(j)) {
            c.save()
            c.clip()
            for (let d = -70; d < 90; d += 17)
              path('M' + (x + d) + ' ' + (y + 78) + 'l55 -78', null, '#ffffff3d', 5)
            c.restore()
          }
        }
      })
      const x = X + step * (2 + shift)
      box(x, 249, 180, 92, 17, free ? blue : '#ff524459', free ? '#fff' : '#d82b3e', 5)
      if (free) tick(x + 90, 295, 'white', 1.5)
      else
        local(x + 90, 295, 1, 0, () => {
          dot(0, 0, 24, '#c62038')
          label('!', 0, 12, 35, 800, 'white', 'center')
        })
      pulse(X + 225, 295, 0.35, '#c62038')
      pulse(X + 315, 295, 2.52, blue)
      ;[
        ['Open', '#dee7f7'],
        ['Booked', '#7383a3'],
        ['Selected', blue],
      ].forEach(([s, v], i) => {
        box(53 + 249 * i, 588, 26, 26, 7, v)
        label(s, 93 + 249 * i, 613, 30, 650, muted)
      })
      box(38, 651, 804, 91, 24, free ? '#d7f6ec' : '#ffe6e6')
      label(free ? '14:00 – 18:00' : '12:00 – 16:00', 68, 709, 37, 800, color)
      label(free ? 'Available' : 'Booking conflict', 810, 709, 37, 800, color, 'right')
    })
  }

  function reservation() {
    const held = t >= 2.15
    const press = slide(t, 0.84, 0.24) - slide(t, 1.12, 0.24)
    panel(116, 151, 768, 754, () => {
      label('Reservation', 52, 106, 60)
      label('Terminal 1', 714, 103, 31, 700, muted, 'right')
      box(52, 151, 664, 2, 1, '#dbe3f4')
      label('Pickup', 52, 237, 33, 650, muted)
      label('Return', 446, 237, 33, 650, muted)
      label('14:00', 47, 335, 88, 780)
      label('18:00', 441, 335, 88, 780)
      path('M337 305h64l-16 -16m16 16l-16 16', null, blue, 7)
      ;[2, 4, 6].forEach((hours, i) => {
        const x = 52 + 226 * i
        box(
          x,
          389,
          212,
          83,
          21,
          i === 1 ? '#e4edff' : '#f1f5fd',
          i === 1 ? blue : '#dae3f4',
          i === 1 ? 3 : 2,
        )
        label(hours + ' hours', x + 106, 443, 34, 750, i === 1 ? blue : muted, 'center')
      })
      dot(76, 549, 20, green)
      tick(76, 549, '#fff', 0.8)
      label(held ? 'Ready for pickup' : 'Available for 4 hours', 112, 561, 37, 750, green)
      local(384, 655, 1 - 0.04 * press, 0, () => {
        box(-332, -54, 664, 108, 27, held ? green : blue)
        if (t > 1 && !held) {
          c.save()
          c.clip()
          box(-332, -54, 664 * clamp((t - 1) / 1.15), 108, 0, '#1232be')
          c.restore()
        }
        label(held ? 'Reserved' : 'Reserve car', 0, 15, 43, 800, '#fff', 'center')
        if (held) tick(-130, 0, '#fff', 1.25)
        pulse(214, 0, 0.94, '#fff')
      })
    })
  }

  function keys() {
    const pickup = slide(t, 0.44, 0.68),
      back = slide(t, returnStart, returnDuration)
    const lift = pickup - back
    const swing = 0.21 * lift
    local(
      519 + 58 * lift,
      301 - 29 * lift,
      0.965 + 0.035 * lift,
      swing,
      () => {
        const metal = grad(
          -130,
          0,
          135,
          0,
          '#53627d',
          '#f6f9ff',
          '#a9b5cf',
          '#e9f4ff',
          '#7788ab',
          '#fff',
          '#61739c',
        )
        const ring = grad(
          -60,
          -110,
          54,
          24,
          '#7585a1',
          '#fdfdff',
          '#abb8d2',
          '#607395',
          '#fff',
          '#96a1bb',
        )
        local(83, 13, 1, -0.38 - 0.12 * lift, () => {
          c.save()
          shade(45, 34, 0.38)
          box(-113, -38, 232, 472, 24, '#113094')
          c.restore()
          box(
            -117,
            -45,
            232,
            472,
            24,
            grad(-117, 0, 115, 0, '#799fff', blue, '#173fe9'),
            '#b9d1ff',
            3,
          )
          box(-110, -38, 218, 457, 17, grad(-100, -30, 112, 400, '#5581ff', blue, '#153fcf'))
          dot(0, 0, 25, '#5371ad', metal, 12)
          label('GateCar', 0, 123, 44, 800, '#fff', 'center')
          label('07', -5, 278, 149, 800, '#fff', 'center', -0.07)
          label('TERMINAL 1', 0, 348, 24, 750, '#fff', 'center', 0.07)
        })
        local(-77, 0, 1, 0.41 + 0.09 * lift, () => {
          c.save()
          shade(54, 37, 0.4)
          box(-139, -35, 278, 499, 52, '#465472')
          c.restore()
          box(-140, -45, 280, 499, 52, metal, '#f5f8ff', 3)
          box(
            -116,
            -26,
            232,
            445,
            38,
            grad(0, -26, 0, 419, '#090f20', '#3c4254', '#121727'),
            '#9caec9',
            4,
          )
          box(-69, -20, 138, 39, 14, '#03081b', metal, 7)
          for (let i = 0; i < 3; i++) {
            const y = 42 + i * 118
            box(
              -110,
              y,
              220,
              114,
              15,
              grad(-80, y, 0, y + 115, '#575e6e', '#282e40', '#11182a'),
              '#929db3',
              2,
            )
            box(-106, y + 3, 212, 105, 12, grad(0, y, 0, y + 112, '#424857', '#252b3a'))
            local(0, y + 55, 1, 0, () => {
              if (i < 2) {
                box(-21, -3, 42, 33, 4, null, '#fff', 5)
                path(
                  i ? 'M-14 -4v-11a14 14 0 0 1 28 0' : 'M-14 -4v-11a14 14 0 0 1 28 0v11',
                  null,
                  '#fff',
                  5,
                )
                path('M0 10v7', null, '#fff', 5)
                if ((i === 1 && lift > 0.5) || (i === 0 && lift < 0.5)) {
                  c.save()
                  c.shadowColor = '#68eacb'
                  c.shadowBlur = 15
                  dot(77, 0, 6, '#73ffe4')
                  c.restore()
                }
              } else {
                path(
                  'M-34 17v-17l14-20h40l14 20v17zM-32 0h64 M-24 18v7 M24 18v7 M-24 9h6 M24 9h-6',
                  null,
                  'white',
                  4,
                )
              }
            })
          }
        })
        c.beginPath()
        c.ellipse(0, -30, 95, 82, 0, 0, tau)
        paint(null, '#576684', 21)
        c.strokeStyle = ring
        c.lineWidth = 17
        c.stroke()
        c.beginPath()
        c.ellipse(84, 3, 21, 34, 0.2, 0, tau)
        paint(null, ring, 10)
      },
    )
  }

  function handover() {
    const state = t < 0.86 ? 0 : t < returnStart + returnDuration ? 1 : 2
    const progress = slide(t, 0.49, 0.5) + slide(t, returnStart, returnDuration)
    panel(976, 143, 818, 778, () => {
      label('Sedan 07', 52, 109, 66)
      label('Terminal 1', 762, 104, 33, 700, muted, 'right')
      box(52, 153, 714, 2, 1, '#dbe3f4')
      box(87, 252, 8, 270, 4, '#d9e3f7')
      box(87, 252, 8, 135 * progress, 4, green)
      ;['Reserved', 'On hire', 'Returned'].forEach((name, i) => {
        const y = 252 + i * 135
        const color = i > state ? '#6d7c9a' : i === state && i !== 2 ? blue : green
        if (i === state) dot(91, y, 44, i === 2 ? '#d1f6e8' : '#e0e9ff')
        dot(91, y, 29, i > state ? '#fff' : color, i > state ? '#c6d1e8' : '#fff', 4)
        if (i <= state) tick(91, y, 'white')
        label(name, 157, y + 16, 49, 780, i === state ? color : i < state ? ink : muted)
        label(['', '14:00', '18:00'][i], 759, y + 13, 38, 700, color, 'right')
      })
      box(47, 616, 724, 113, 28, state === 2 ? green : blue)
      label(
        ['Hand over keys', 'Return vehicle', 'Back at Terminal 1'][state],
        409,
        688,
        44,
        800,
        '#fff',
        'center',
      )
      pulse(687, 670, 0.49, 'white')
      pulse(687, 670, returnStart, 'white')
    })
  }

  // Lane markings carry the direction of travel across the three chapters.
  const elapsed = scene * 4 + (scene === 2 ? Math.min(t, returnStart + returnDuration) : t)
  const road = c.createRadialGradient(515 + scene * 218, 339, 20, 635, 362, 1570)
  road.addColorStop(0, '#edf6ff')
  road.addColorStop(0.51, '#abc8ff')
  road.addColorStop(1, '#638bee')
  c.fillStyle = road
  c.fillRect(0, 0, 1920, 1080)
  c.save()
  c.setLineDash([126, 83])
  c.lineDashOffset = -elapsed * 85
  for (let x = -690; x < 2000; x += 790) {
    path('M' + x + ' -100l575 1300', null, '#ffffff3b', 14)
  }
  c.restore()
  if (scene === 0) {
    title('GateCar', 117, 436, 191, 'FLEET OPERATIONS')
    const travel = 21 * slide(t, 0, 1.35)
    sedan(106 + travel, 550, 0.965, travel / 0.965)
    timetable()
  } else if (scene === 1) {
    title('Sedan 07', 995, 433, 165, 'GATECAR   /   TERMINAL 1')
    sedan(954, 539, 1.064, 0)
    reservation()
  } else {
    keys()
    handover()
  }
  c.restore()
}
