// Run with node scripts/sculpture-stills.mjs after changing the Three.js forms.
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import ts from 'typescript'

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage()
  page.on('console', (m) => {
    if (m.type() === 'error') throw Error(m.text())
  })
  const module = ts.transpile(await readFile('src/lib/sculpture.ts', 'utf8'), {
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext,
  })
  await page.route('http://render.local/**', async (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: `<script type="importmap">{"imports":{"three":"/build/three.module.js","three/":"/"}}</script>`,
      })
    if (path === '/form.js') return route.fulfill({ contentType: 'text/javascript', body: module })
    return route.fulfill({ path: 'node_modules/three' + path })
  })
  await page.goto('http://render.local/')
  const stills = await page.evaluate(async () => {
    const { sculpture } = await import('/form.js')
    const canvas = document.createElement('canvas')
    const obj = sculpture(canvas)
    const images = Array.from({ length: 5 }, (_, i) => {
      obj.shape(i)
      obj.draw(400)
      return canvas.toDataURL('image/webp', 0.89).split(',')[1]
    })
    obj.dispose()
    return images
  })
  for (const [i, data] of stills.entries())
    await writeFile('public/assets/form-' + i + '.webp', Buffer.from(data, 'base64'))
} finally {
  await browser.close()
}
