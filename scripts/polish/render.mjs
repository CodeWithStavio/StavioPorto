// Run from the project root with Chrome and ffmpeg installed.
import { chromium } from '@playwright/test'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import sharp from 'sharp'

const browser = await chromium.launch({ channel: 'chrome' })
const folder = 'public/assets/head2toes/shades'
const sample = process.argv.includes('--sample')
const fps = 36
try {
  await mkdir(folder, { recursive: true })
  const page = await browser.newPage()
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text())
  })
  // Serve just the scene and local Three.js modules inside this rendering tab.
  await page.route('http://polish.local/**', async (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: '<script type="importmap">{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script>',
      })
    const file = ['/scene.mjs', '/studio.glsl'].includes(path)
      ? 'scripts/polish' + path
      : 'node_modules/three' + path
    return route.fulfill({ contentType: 'text/javascript', body: await readFile(file) })
  })
  await page.goto('http://polish.local/')
  await page.evaluate(async () => {
    window.render = (await import('/scene.mjs')).render
  })
  const frame = async (i, t, photo = false) =>
    Buffer.from(
      (await page.evaluate(([i, t, photo]) => window.render(i, t, photo), [i, t, photo])).split(
        ',',
      )[1],
      'base64',
    )
  if (process.argv.includes('--index')) {
    for (const [shade, angle] of [
      [0, 0.08],
      [1, -0.26],
      [2, 0.29],
    ]) {
      await sharp(await frame(shade, angle, 'cutout'))
        .trim({ threshold: 3 })
        .resize({ height: 620 })
        .webp({ quality: 93 })
        .toFile(folder + '/' + shade + '-index.webp')
    }
  } else {
    const images = []
    for (let i = 0; i < 6; i++) {
      if (sample) {
        const times = [0, 0.32, 0.58, 0.79, 1]
        for (const [col, t] of times.entries())
          images.push({
            input: await sharp(await frame(i, t))
              .resize(245)
              .toBuffer(),
            top: i * 245,
            left: col * 245,
          })
        continue
      }
      await sharp(await frame(i, 0))
        .webp({ quality: 93 })
        .toFile(folder + '/' + i + '-poster.webp')
      await sharp(await frame(i, 0, true))
        .resize(800)
        .webp({ quality: 92 })
        .toFile(folder + '/' + i + '.webp')
      const encoder = spawn(
        'ffmpeg',
        [
          '-hide_banner',
          '-loglevel',
          'error',
          '-y',
          '-f',
          'image2pipe',
          '-framerate',
          String(fps),
          '-vcodec',
          'mjpeg',
          '-i',
          '-',
          '-an',
          '-vcodec',
          'libx264',
          '-preset',
          'medium',
          '-crf',
          '20',
          '-pix_fmt',
          'yuv420p',
          '-movflags',
          '+faststart',
          folder + '/' + i + '.mp4',
        ],
        { stdio: ['pipe', 'ignore', 'inherit'] },
      )
      const exit = once(encoder, 'exit')
      for (let j = 0; j < fps * 4; j++)
        if (!encoder.stdin.write(await frame(i, j / (fps * 4 - 1))))
          await once(encoder.stdin, 'drain')
      encoder.stdin.end()
      if ((await exit)[0] !== 0) throw Error('ffmpeg failed')
      console.log('Rendered', i)
    }
    if (sample)
      await sharp({ create: { width: 1225, height: 1470, channels: 3, background: 'white' } })
        .composite(images)
        .jpeg({ quality: 90 })
        .toFile('/tmp/stavio-polish.jpg')
  }
} finally {
  await browser.close()
}
