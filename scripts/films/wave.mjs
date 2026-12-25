// The same interview travels from the recording to the museum notice and the two verdicts.
const frost = '#aef3ff'
const amber = '#ffcb85'
const white = '#ffffff'
const ink = '#101837'
const clamp = (x) => Math.min(1, Math.max(x, 0))

function text(
  c,
  value,
  x,
  y,
  size,
  color = white,
  weight = 700,
  align = 'left',
  style = 'Manrope',
) {
  c.font = weight + ' ' + size + 'px ' + style + ', sans-serif'
  c.letterSpacing = (style === 'Manrope' ? -size * 0.051 : 0) + 'px'
  c.fillStyle = color
  c.textAlign = align
  c.fillText(value, x, y)
  return c.measureText(value).width
}
function label(c, value, x, y, color = white, align = 'left') {
  text(c, value, x, y, 34, color, 500, align, 'Menlo, monospace')
}

function line(c, x1, y1, x2, y2, width, color) {
  c.beginPath()
  c.moveTo(x1, y1)
  c.lineTo(x2, y2)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

function background(c, t) {
  const bg = c.createRadialGradient(530 + Math.sin(t) * 70, 180, 0, 670, 400, 1390)
  bg.addColorStop(0, '#466cff')
  bg.addColorStop(0.52, '#1a3cd5')
  bg.addColorStop(1, '#080d43')
  c.fillStyle = bg
  c.fillRect(0, 0, 1920, 1080)
  // Fine, drifting traces of the signal in the blue stock.
  for (let n = 0; n < 52; n++) {
    c.beginPath()
    c.moveTo(-20, 1250 - n * 14)
    c.bezierCurveTo(780, 740 + Math.sin(t) * 72, 1310, 1760 - 20 * n, 2020, -180 - 12 * n)
    c.strokeStyle = '#95dbff13'
    c.lineWidth = 1.6
    c.stroke()
  }
}

function brand(c, logo, x, y, size) {
  c.drawImage(logo, x, y - size * 0.68, size * 1.06, size * 0.67)
  text(c, 'Wave', x + size * 1.22, y, size, white, 800)
}

function waveform(c, x, y, w, h, count, t, progress) {
  const gap = w / count
  c.save()
  c.lineCap = 'round'
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count
    const beat = (u * 6) % 1
    const phrase = [0.52, 0.82, 1, 0.74, 0.47, 0.98][Math.floor(u * 6)]
    const peak = phrase * Math.sin(beat * Math.PI) ** 2 * (0.8 + 0.2 * Math.sin(u * 77) ** 2)
    const voice = 0.6 + 0.32 * Math.cos(i * 7) ** 2 + 0.08 * Math.sin(i * 1.4 - t * 7)
    const amplitude = h * (0.018 + peak * voice)
    const pos = x + w * u
    line(c, pos, y - amplitude, pos, y + amplitude, gap * 0.62, u < progress ? frost : '#aecaff99')
  }
  c.restore()
}

function recording(c, t, logo) {
  brand(c, logo, 114, 272, 198)
  label(c, 'MUSEUM DIRECTOR', 1798, 201, frost, 'right')
  text(c, 'Interview', 1798, 277, 70, white, 650, 'right')
  const p = clamp(0.025 + t / 3.64)
  const head = 120 + 1680 * p
  for (let i = 0; i <= 80; i++) {
    const x = 120 + 21 * i
    line(c, x, 361, x, i % 10 ? 371 : 385, 2.5, '#d6e5ffaa')
  }
  waveform(c, 120, 500, 1680, 127, 142, t, p)
  const glow = c.createLinearGradient(head - 146, 0, head, 0)
  glow.addColorStop(0, '#b8ffff00')
  glow.addColorStop(1, '#b8ffff3d')
  c.fillStyle = glow
  c.fillRect(head - 146, 358, 146, 283)
  line(c, head, 358, head, 641, 4, white)
  c.fillStyle = white
  c.beginPath()
  c.roundRect(head - 16, 348, 32, 18, 5)
  c.fill()
  const words = ['“The', 'city', 'museum', 'opens', 'on', 'Friday.”']
  c.font = '650 94px Manrope'
  c.letterSpacing = '-4.794px'
  const width = words.reduce((sum, word) => sum + c.measureText(word).width, 5 * 24)
  let x = 960 - width / 2
  words.forEach((word, i) => {
    const active = clamp((p * 6 - i) * 3)
    c.save()
    c.globalAlpha *= 0.69 + 0.31 * active
    x += 24 + text(c, word, x, 749 - active * 6, 94, i === 5 && active ? frost : white, 650)
    c.restore()
  })
}

function bulletin(c, t) {
  c.save()
  c.translate(1420, 455 - 26 * (1 - clamp(t / 0.8)) ** 3)
  c.rotate(0.047 - Math.sin(t * 0.6) * 0.018)
  c.shadowBlur = 60
  c.shadowColor = '#020a5799'
  c.shadowOffsetY = 30
  const paper = c.createLinearGradient(0, -400, 0, 390)
  paper.addColorStop(0, '#f7f6ec')
  paper.addColorStop(0.5, '#fffefa')
  paper.addColorStop(0.5 + 0.001, '#e9e9df')
  paper.addColorStop(0.58, '#fafaf3')
  paper.addColorStop(1, '#f6f5eb')
  c.fillStyle = paper
  c.fillRect(-342, -393, 684, 786)
  c.shadowColor = 'transparent'
  // Museum letterhead.
  line(c, -282, -299, -230, -326, 7, ink)
  line(c, -230, -326, -178, -299, 7, ink)
  for (let i = 0; i < 5; i++) line(c, -270 + i * 20, -296, -270 + i * 20, -257, 9, ink)
  line(c, -281, -251, -179, -251, 8, ink)
  label(c, 'MUSEUM BULLETIN', 272, -272, ink, 'right')
  line(c, -281, -210, 281, -210, 3, ink)
  text(c, 'Opening date', -284, -80, 84, ink, 500, 'left', 'Georgia')
  const old = text(c, 'Friday', -279, 150, 112, '#737483', 600)
  const strike = clamp((t - 1.1) / 0.44)
  line(c, -282, 123, -282 + (old + 14) * strike, 123 - 17 * strike, 10, '#dd5036')
  const reveal = 1 - (1 - clamp((t - 1.55) / 0.53)) ** 3
  c.globalAlpha *= reveal
  text(c, 'Sunday', -283, 285 + (1 - reveal) * 40, 139, '#2146d9', 800)
  c.restore()
}

function transcript(c, t, logo) {
  brand(c, logo, 119, 191, 76)
  label(c, 'WHISPER TRANSCRIPT', 941, 179, frost, 'right')
  line(c, 121, 251, 941, 251, 2, '#fff8')
  text(c, 'The city museum', 119, 371, 92)
  const pre = text(c, 'opens on ', 119, 473, 92)
  const friday = text(c, 'Friday.', 119 + pre, 473, 92, frost)
  line(c, 119 + pre, 500, 119 + pre + (friday - 15) * clamp((t - 0.08) / 0.46), 500, 6, frost)
  c.save()
  c.direction = 'rtl'
  text(c, 'يفتتح متحف المدينة أبوابه', 941, 606, 76, white, 700, 'right', 'Arial')
  const prefix = text(c, 'يوم ', 941, 707, 76, white, 700, 'right', 'Arial')
  const date = text(c, 'الجمعة', 941 - prefix, 707, 76, frost, 700, 'right', 'Arial')
  text(c, ' المقبل.', 941 - prefix - date, 707, 76, white, 700, 'right', 'Arial')
  line(c, 941 - prefix, 737, 941 - prefix - date * clamp((t - 0.63) / 0.46), 737, 6, frost)
  c.restore()
  waveform(c, 122, 824, 816, 37, 100, t, clamp(t / 3.8))
  bulletin(c, t)
}

function verdicts(c, t, logo) {
  c.fillStyle = '#070d32eb'
  c.fillRect(960, 0, 960, 1080)
  brand(c, logo, 119, 191, 76)
  label(c, 'INTERVIEW ANALYSIS', 1800, 178, '#bdcfff', 'right')
  line(c, 120, 249, 1800, 249, 2, '#fff6')
  waveform(c, 122, 424, 708, 95, 63, t, clamp(t / 1.6))
  const strike = clamp((t - 0.4) / 0.48)
  const old = text(c, 'Friday', 1080, 467, 83, '#bcc8f4')
  line(c, 1080, 444, 1080 + (old + 9) * strike, 444 - 12 * strike, 8, amber)
  c.save()
  c.globalAlpha *= clamp((t - 0.86) / 0.35)
  text(c, '→', 1345, 463, 83, amber, 500, 'left', 'Arial')
  text(c, 'Sunday', 1463, 467, 83, amber)
  c.restore()
  for (const [x, time, first, second, model, color] of [
    [116, 0.2, 'Human', 'voice', '01  /  Wav2Vec2', frost],
    [1076, 1.15, 'Misleading', 'claim', '02  /  XLM-RoBERTa', amber],
  ]) {
    text(c, model, x + 5, 845, 40, color, 500, 'left', 'Menlo, monospace')
    c.save()
    const amount = 1 - (1 - clamp((t - time) / 0.66)) ** 3
    c.globalAlpha *= clamp(1 - amount * 2)
    text(c, x < 960 ? 'Voice' : 'Claim', x, 623 - amount * 56, 139, color, 800)
    text(c, 'check', x, 754 - amount * 56, 139, color, 800)
    c.restore()
    c.save()
    c.globalAlpha *= clamp(amount * 2 - 1)
    c.translate(0, (1 - amount) * 56)
    text(c, first, x, 623, 139, white, 800)
    text(c, second, x, 754, 139, white, 800)
    c.restore()
  }
}

export function draw(ctx, scene, t, logo) {
  ctx.save()
  ctx.textBaseline = 'alphabetic'
  background(ctx, t * 0.65 + scene * 2.6)
  const shot = [recording, transcript, verdicts][scene]
  shot(ctx, t, logo)
  ctx.restore()
}
