import sharp from 'sharp'

// iPhone 17 Pro Max front view in display pixels. Keep system chrome outside
// the original capture. The unframed source remains available for zoom.
const width = 1320,
  height = 2868,
  x = 56,
  y = 48
const svg = (w, h, contents) =>
  Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${contents}</svg>`,
  )
const mask = svg(width, height, '<rect width="1320" height="2868" rx="186"/>')
const shell = svg(
  1432,
  2964,
  `
  <defs>
    <linearGradient id="metal" x2="36%" y2="100%">
      <stop stop-color="#989aa2"/><stop offset=".09" stop-color="#fdfefe"/>
      <stop offset=".155" stop-color="#5c6068"/><stop offset=".37" stop-color="#bbbfc7"/>
      <stop offset=".62" stop-color="#626573"/><stop offset=".86" stop-color="#e4e5ea"/>
      <stop offset=".89" stop-color="#535563"/><stop offset="1" stop-color="#b1b4bf"/>
    </linearGradient>
    <linearGradient id="key" x2="0%" y2="100%">
      <stop stop-color="#fafafa"/><stop offset=".07" stop-color="#93949d"/>
      <stop offset=".93" stop-color="#575862"/><stop offset="1" stop-color="white"/>
    </linearGradient>
  </defs>
  <g fill="url(#key)" stroke="#37383d" stroke-width="2">
    ${[
      [1, 565, 101],
      [1, 772, 204],
      [1, 1032, 204],
      [1407, 896, 333],
      [1407, 2020, 235],
    ]
      .map(([left, top, h]) => `<rect x="${left}" y="${top}" width="24" height="${h}" rx="10"/>`)
      .join('')}
  </g>
  <rect x="10" y="2" width="1412" height="2960" rx="230" fill="url(#metal)" stroke="#888891" stroke-width="3"/>
  <rect x="22" y="14" width="1388" height="2936" rx="219" fill="#060608" stroke="#34343c" stroke-width="5"/>
  <rect x="29" y="21" width="1374" height="2922" rx="212" fill="none" stroke="#ffffff44" stroke-width="2"/>
  <rect x="593" y="21" width="246" height="8" rx="4" fill="#272830"/>
`,
)
function chrome(ink, topColor, bottomColor, end) {
  return svg(
    width,
    height,
    `
  <rect width="1320" height="175" fill="${topColor}"/>
  <rect y="${end}" width="1320" height="268" fill="${bottomColor}"/>
  <rect x="470" y="35" width="380" height="111" rx="56" fill="black" stroke="#222229" stroke-width="2"/>
  <circle cx="790" cy="90" r="21" fill="#0a0b13"/><circle cx="790" cy="90" r="11" fill="#16172d"/>
  <circle cx="785" cy="86" r="5" fill="#23335a"/>
  <g fill="${ink}">
    <text x="160" y="111" font-family="Arial, sans-serif" font-weight="bold" font-size="53">9:41</text>
    ${[0, 1, 2, 3].map((i) => `<rect x="${954 + i * 16}" y="${99 - i * 9}" width="12" height="${12 + i * 9}" rx="3"/>`).join('')}
    <path d="M1030 83q32-29 64 0l-7 8q-25-22-50 0zm11 12q21-19 42 0l-7 8q-14-13-28 0zm11 12q10-10 20 0l-10 10z"/>
    <rect x="1110" y="73" width="75" height="38" rx="10" fill="none" stroke="${ink}" stroke-width="4" opacity=".65"/>
    <rect x="1115" y="78" width="65" height="28" rx="6"/><rect x="1190" y="85" width="5" height="14" rx="2"/>
    <rect x="468" y="2827" width="384" height="13" rx="7"/>
  </g>`,
  )
}

export async function framePhone(source, target) {
  const { width: w, height: h } = await sharp(source).metadata()
  const scale = Math.min(width / w, 2602 / h)
  const cw = Math.round(w * scale),
    ch = Math.round(h * scale)
  const top = 175,
    left = Math.floor((width - cw) / 2)
  const capture = await sharp(source).resize(cw, ch).removeAlpha().png().toBuffer()
  const { data } = await sharp(capture)
    .resize(1, 24, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true })
  const tone = (i) => (data[i] + data[i + 1] + data[i + 2] > 430 ? 'black' : 'white')
  const band = (i) => 'rgb(' + Array.from(data.slice(i, i + 3)).join(',') + ')'
  const screen = await sharp(capture)
    .extend({ top, left, bottom: height - ch - top, right: width - cw - left, extendWith: 'copy' })
    .composite([
      { input: chrome(tone(0), band(0), band(69), top + ch) },
      { input: mask, blend: 'dest-in' },
    ])
    .png()
    .toBuffer()
  await sharp(shell)
    .composite([{ input: screen, left: x, top: y }])
    .webp({ quality: 95, smartSubsample: true })
    .toFile(target)
}
