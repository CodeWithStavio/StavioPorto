// node scripts/films/render.mjs wave [--proof]  (Chrome and ffmpeg on PATH)
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const slug = process.argv[2]
if (!['acelounge', 'gatecar', 'wave', 'fuse', 'divvy'].includes(slug)) {
  throw new Error('Choose a film: acelounge, gatecar, wave, fuse or divvy')
}
const proof = process.argv.includes('--proof')
const base = 'public/assets/' + slug + '/'
const fps = 48
const data = async (path, mime) =>
  'data:' + mime + ';base64,' + (await readFile(path)).toString('base64')
const source = await data('scripts/films/' + slug + '.mjs', 'text/javascript')
const logo =
  slug === 'gatecar' ? null : await data('scripts/covers/' + slug + '.webp', 'image/webp')
const font = await data(
  'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  'font/woff2',
)
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  await page.evaluate(
    async ({ source, font, logo }) => {
      const family = new FontFace('Manrope', 'url(' + font + ')', { weight: '200 800' })
      document.fonts.add(await family.load())
      const image = logo ? new Image() : null
      if (image) {
        image.src = logo
        await image.decode()
      }
      const { draw } = await import(source)
      const canvas = document.createElement('canvas')
      canvas.width = 1920
      canvas.height = 1080
      const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true })
      // Each wipe ends on a complete frame at the chapter marker, including the loop.
      window.frame = (time, still) => {
        const scene = Math.floor(time / 4)
        const t = time % 4
        ctx.reset()
        ctx.save()
        draw(ctx, scene, t, image)
        ctx.restore()
        if (t > 3.6) {
          const p = (t - 3.6) / 0.4
          const edge = 2120 * (0.5 - Math.cos(p * Math.PI) / 2)
          ctx.beginPath()
          ctx.moveTo(0, 0)
          ctx.lineTo(edge, 0)
          ctx.lineTo(edge - 200, 1080)
          ctx.lineTo(0, 1080)
          ctx.clip()
          draw(ctx, (scene + 1) % 3, 0, image)
        }
        return canvas.toDataURL(still ? 'image/png' : 'image/jpeg', 0.98).split(',')[1]
      }
    },
    { source, font, logo },
  )
  const frame = async (time, still = false) =>
    Buffer.from(await page.evaluate(([t, png]) => window.frame(t, png), [time, still]), 'base64')
  if (proof) {
    const tiles = []
    for (const time of [0, 1.6, 3.5, 4, 5.6, 7.5, 8, 9.6, 11.5]) {
      const input = await sharp(await frame(time))
        .resize(560)
        .png()
        .toBuffer()
      tiles.push({ input, left: (tiles.length % 3) * 560, top: Math.floor(time / 4) * 315 })
    }
    const path = join(tmpdir(), slug + '-film.jpg')
    await sharp({ create: { width: 1680, height: 945, channels: 3, background: '#000' } })
      .composite(tiles)
      .jpeg({ quality: 95 })
      .toFile(path)
    console.log(path)
  } else {
    await sharp(await frame(0, true))
      .webp({ quality: 92 })
      .toFile(base + 'still.webp')
    const output = (file, width, crf) => [
      '-vf',
      'scale=' + width + ':-2:flags=lanczos:out_color_matrix=bt709:out_range=tv',
      '-c:v',
      'libx264',
      '-threads',
      '3',
      '-preset',
      'fast',
      '-crf',
      crf,
      '-g',
      String(fps * 2),
      '-pix_fmt',
      'yuv420p',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_primaries',
      'bt709',
      '-movflags',
      '+faststart',
      base + file + '.mp4',
    ]
    const encoder = spawn(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-c:v',
        'mjpeg',
        '-i',
        '-',
        ...output('film', 1920, '17'),
        ...output('mobile', 1280, '21'),
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    const exit = once(encoder, 'close')
    try {
      for (let i = 0; i < fps * 12; i++) {
        if (!encoder.stdin.write(await frame(i / fps))) await once(encoder.stdin, 'drain')
      }
    } finally {
      encoder.stdin.end()
    }
    if ((await exit)[0] !== 0) throw new Error('Failed to encode ' + slug)
    console.log('Rendered ' + slug)
  }
} finally {
  await browser.close()
}
