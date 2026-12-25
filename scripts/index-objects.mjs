// Bake the same models at rest for reduced motion and devices without WebGL.
import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import ts from 'typescript'
import sharp from 'sharp'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  await page.route('http://render.local/**', async (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: '<script type="importmap">{"imports":{"three":"/build/three.module.js","three/":"/"}}</script>',
      })
    if (path === '/products.ts' || path === '/register.ts' || path === '/offer.ts')
      return route.fulfill({
        contentType: 'text/javascript',
        body: ts.transpile(await readFile('src/lib/spatial' + path, 'utf8'), {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2020,
        }),
      })
    return route.fulfill({
      path: (path.startsWith('/assets/') ? 'public' : 'node_modules/three') + path,
    })
  })
  await page.goto('http://render.local/')
  for (const name of ['rings', 'two-connect', 'ee-institution', 'offerly']) {
    const content = await page.evaluate(async (folder) => {
      const T = await import('three')
      const make = ['rings', 'two-connect'].includes(folder)
        ? (await import('/products.ts')).product(folder === 'rings')
        : folder === 'offerly'
          ? (await import('/offer.ts')).offer
          : await (await import('/register.ts')).register()
      const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
      const canvas = renderer.domElement
      document.body.appendChild(canvas)
      renderer.setSize(896, 800)
      const scene = new T.Scene()
      const camera = new T.OrthographicCamera(-1.12, 1.12, 1, -1, 0.1, 80)
      camera.position.z = 12
      const model = make({ scene, canvas, camera, paint() {} })
      model.update(0, -1)
      model.frame(1.12, 0.03)
      renderer.render(scene, camera)
      const data = canvas.toDataURL().split(',')[1]
      model.dispose()
      renderer.dispose()
      return data
    }, name)
    await sharp(Buffer.from(content, 'base64'))
      .resize(850)
      .webp({ quality: 92 })
      .toFile('public/assets/' + name + '/preview.webp')
  }
} finally {
  await browser.close()
}
