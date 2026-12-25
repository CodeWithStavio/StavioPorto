// Bake each Three.js still once. Use a closer framing for the small archive rows.
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const browser = await chromium.launch({ channel: 'chrome' })
await mkdir('public/assets/archive', { recursive: true })
try {
  const page = await browser.newPage()
  await page.route('http://render.local/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: '<script type="importmap">{"imports":{"three":"/build/three.module.js","three/":"/"}}</script>',
      })
    if (path === '/studio.mjs')
      return route.fulfill({ path: 'scripts/covers/studio.mjs', contentType: 'text/javascript' })
    if (path.startsWith('/logos/'))
      return route.fulfill({ path: 'scripts/covers/' + path.slice(7) })
    return route.fulfill({ path: 'node_modules/three' + path })
  })
  await page.goto('http://render.local/')
  for (const slug of ['acelounge', 'divvy', 'wave', 'fuse', 'gatecar']) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(slug)) continue
    const [poster, object] = await page.evaluate(
      async (slug) => (await import('/studio.mjs')).shoot(slug),
      slug,
    )
    const dir = 'public/assets/' + slug
    await mkdir(dir, { recursive: true })
    const photo = sharp(Buffer.from(poster, 'base64'))
    await photo
      .clone()
      .resize(1920)
      .webp({ quality: 91 })
      .toFile(dir + '/cover.webp')
    await photo
      .extract({ top: 95, left: 312, width: 2576, height: 1610 })
      .resize(560)
      .webp({ quality: 90 })
      .toFile('public/assets/archive/' + slug + '.webp')
    await sharp(Buffer.from(object, 'base64'))
      .trim()
      .resize(620, 520, { fit: 'inside' })
      .webp({ quality: 94 })
      .toFile(dir + '/preview.webp')
    console.log(slug)
  }
} finally {
  await browser.close()
}
