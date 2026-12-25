import { expect, test } from '@playwright/test'
import { featured, projects } from '../src/constants'

test('all sitemap routes are readable on phones and desktops', async ({ page, request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  const paths = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => new URL(m[1]).pathname)
  expect(paths).toEqual(expect.arrayContaining(projects.map((p) => '/work/' + p.slug)))
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  for (const path of paths) {
    expect((await page.goto(path))?.ok(), path).toBeTruthy()
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('h1')).toHaveCount(1)
    for (const width of [320, 390, 700, 701, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      const overflow = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll(
            'body, h1, h2, .actions, .site-head, .list-item, .archive-row, .filters',
          ),
        )
          .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 4)
          .map((el) => el.tagName + '.' + el.className),
      )
      expect(overflow, path + ' at ' + width).toEqual([])
    }
  }
  expect(errors).toEqual([])
})

test('Rings selection survives navigation and the viewer restores keyboard focus', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: /^Rings —/ }).click()
  await page.getByRole('button', { name: 'Gym CRM' }).click()
  await page.reload()
  await expect(page).toHaveURL(/work\/rings#gym-crm$/)
  const trigger = page.getByRole('button', { name: 'View Rings screens', exact: true })
  await expect(page.getByRole('button', { name: 'Gym CRM' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await trigger.click()
  const picker = page.getByLabel('Jump to screen')
  for (const [, label] of featured[0].editions[1].shots) {
    await picker.selectOption({ label })
    const image = page.getByRole('dialog').getByRole('img')
    await expect(image).toHaveAttribute('alt', 'Rings — ' + label)
    await image.evaluate((img: HTMLImageElement) => img.decode())
  }
  await page.getByLabel('Zoom image').click()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})

test('all six desktop previews autoplay, open stills and resume after closing the gallery', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const video = page.locator('.film video')
  const dialog = page.getByRole('dialog')
  for (const project of featured) {
    await page.goto('/work/' + project.slug)
    for (const edition of project.editions) {
      if (project.editions.length > 1)
        await page.getByRole('button', { name: edition.name }).click()
      await expect
        .poll(() =>
          video.evaluate(
            (v: HTMLVideoElement, folder) =>
              v.muted &&
              v.loop &&
              v.playsInline &&
              v.currentSrc.includes('/' + folder + '/') &&
              v.currentTime > 0.1,
            edition.folder,
          ),
        )
        .toBe(true)
      const trigger = page.getByRole('button', { name: 'View ' + project.title + ' screens' })
      await trigger.click()
      await expect(dialog.getByRole('img')).toBeVisible()
      await expect(dialog.locator('video')).toHaveCount(0)
      await expect(video).toHaveJSProperty('paused', true)
      const stopped = await video.evaluate((v: HTMLVideoElement) => v.currentTime)
      await page.keyboard.press('Escape')
      await expect(trigger).toBeFocused()
      await expect
        .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
        .toBeGreaterThan(stopped)
    }
  }
})

test('mobile previews wait for a tap and never restart on scroll or gallery close', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const player = page.locator('#rings video')
  await expect(player.locator('source').first()).toBeAttached()
  await expect(player).toHaveJSProperty('autoplay', false)
  await expect(player).toHaveJSProperty('paused', true)
  await page.getByRole('button', { name: 'Play Rings preview' }).click()
  await expect
    .poll(() => player.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0.1)
  await expect(player).toHaveJSProperty(
    'currentSrc',
    new URL('/assets/rings/mobile.mp4', page.url()).href,
  )
  await page.getByRole('button', { name: 'Pause Rings preview' }).click()
  await expect(player).toHaveJSProperty('paused', true)
  await player.evaluate((v: HTMLVideoElement) => {
    v.currentTime = 7
  })
  await page.getByRole('button', { name: 'View Rings screens' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('img')).toHaveAttribute('alt', 'Rings — Class booking')
  await dialog.getByLabel('Show Membership credits').click()
  await expect(dialog.getByRole('img')).toHaveAttribute('alt', 'Rings — Membership credits')
  await dialog.getByLabel('Close viewer').click()
  await expect(page).toHaveURL(/\/$/)
  await expect(player).toHaveJSProperty('paused', true)
  await page.getByRole('button', { name: 'Resume Rings preview' }).click()
  await expect(player).toHaveJSProperty('paused', false)
  await page.locator('#offerly').evaluate((el) => el.scrollIntoView())
  await expect(player).toHaveJSProperty('paused', true)
  await expect(page.locator('#offerly video')).toHaveJSProperty('paused', true)
  await player.scrollIntoViewIfNeeded()
  await expect(player).toHaveJSProperty('paused', true)
  await page.getByRole('button', { name: 'Resume Rings preview' }).click()
  await expect(player).toHaveJSProperty('paused', false)
  await page.getByRole('button', { name: 'View Rings screens' }).click()
  await dialog.getByLabel('Close viewer').click()
  await expect(player).toHaveJSProperty('paused', true)
})

test('reduced motion starts with still posters and supports explicit playback', async ({
  page,
}) => {
  await page.goto('/')
  const player = page.locator('#rings video')
  await expect(player.locator('source').first()).toBeAttached()
  await expect(player).toHaveJSProperty('paused', true)
  await page.getByRole('button', { name: 'Play Rings preview' }).click()
  await expect
    .poll(() => player.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0.1)
})

test('mobile navigation stays visible and preserves archive filters and theme', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Main' })
  for (const name of ['Home', 'Work', 'About', 'Contact']) {
    await expect(nav.getByRole('link', { name })).toBeInViewport()
  }
  await expect(page.getByRole('banner').getByText('Résumé')).toBeInViewport()
  await nav.getByText('Work').click()
  await expect(page.locator('.archive-row')).toHaveCount(projects.length)
  await page.getByRole('button', { name: 'Research' }).click()
  await expect(page.locator('.archive-row')).toHaveCount(2)
  await page.locator('.archive-row').first().click()
  await expect(page).toHaveURL(/work\/wave$/)
  await page.goBack()
  await expect(page.locator('.archive-row')).toHaveCount(2)
  await expect(page.locator('html')).toHaveClass('dark')
  await page.getByLabel('Switch light and dark themes').click()
  await page.goto('/lab')
  await expect(page.locator('html')).not.toHaveClass('dark')
  await expect(page.locator('.list-item')).toHaveCount(2)
  expect((await page.request.get('/resume.pdf')).headers()['content-type']).toContain(
    'application/pdf',
  )
})

test('one project link opens the case study and its interactive layers with the keyboard', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('.project-preview')).toHaveCount(projects.length)
  await page.locator('.project-preview').first().focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/work\/rings$/)
  await page.getByText('Try demo').click()
  await expect(page.locator('.demo-head')).toBeInViewport()
  const data = page.locator('.layers button').nth(3)
  await data.click()
  await expect(data).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('#layer-3')).toBeVisible()
})

test('the 3D report keeps the store and day across languages and exports the weekly sample', async ({
  page,
}) => {
  await page.goto('/?project=two-connect#interface')
  await expect(page).toHaveURL(/work\/two-connect#interface$/)
  const demo = page.getByRole('region', { name: 'Interactive demo' })
  await expect(page.locator('.demo-head')).toBeInViewport()
  await expect(demo.locator('.selection')).toContainText('Clay House')
  await expect(demo.locator('.report-note')).toContainText('26.4%')
  const picker = demo.locator('.store-picker')
  const inset = () =>
    picker.evaluate((el) => {
      const bounds = el.getBoundingClientRect()
      const arrow = el.querySelector('svg')!.getBoundingClientRect()
      return getComputedStyle(el).direction === 'rtl'
        ? arrow.left - bounds.left
        : bounds.right - arrow.right
    })
  expect(await inset()).toBeGreaterThanOrEqual(9)
  const chart = demo.locator('.city canvas')
  await expect(chart).toBeVisible()
  await chart.scrollIntoViewIfNeeded()
  const bounds = (await chart.boundingBox())!
  const tag = demo.locator('.tower-label')
  await expect(tag).toHaveText('24')
  await expect(tag).toHaveAttribute('style', /translate/)
  const before = await tag.getAttribute('style')
  await page.mouse.move(bounds.x + bounds.width * 0.25, bounds.y + bounds.height / 2)
  await page.mouse.down()
  await page.mouse.move(bounds.x + bounds.width * 0.75, bounds.y + bounds.height / 2, { steps: 10 })
  await page.mouse.up()
  await expect(tag).not.toHaveAttribute('style', before!)
  await expect(tag).toHaveText('24')
  await demo.locator('.metric-switch button').last().click()
  await expect(demo.locator('.selection')).toContainText('Mira Home')
  await demo.getByLabel('Store', { exact: true }).selectOption('0')
  await demo.getByRole('button', { name: /19 Dec/ }).click()
  await demo.getByText('العربية').click()
  await expect(demo.locator('.report')).toHaveAttribute('dir', 'rtl')
  expect(await inset()).toBeGreaterThanOrEqual(9)
  await expect(demo.locator('.selection')).toContainText('Noura Studio')
  await expect(demo.locator('.selection')).toContainText('19 ديسمبر')
  await demo.getByText('English', { exact: true }).click()
  const csv = page.waitForEvent('download')
  await demo.getByText(/Export CSV/).click()
  const result = await csv
  const lines = (
    await (await import('node:fs/promises')).readFile(await result.path(), 'utf8')
  ).split('\r\n')
  expect(lines).toHaveLength(50)
  const rows = lines.slice(1).map((s) => s.split(',').slice(2).map(Number))
  expect([0, 1, 2, 3].map((i) => rows.reduce((sum, c) => sum + c[i], 0))).toEqual([
    4534, 4359, 91, 84,
  ])
  await demo.getByText('Engineering notes').click()
  await expect(demo.getByText('Read the spike')).toBeVisible()
  await page.getByRole('link', { name: 'Head2Toes', exact: true }).click()
  await expect(page).toHaveURL(/work\/head2toes$/)
  await expect(page.locator('.case-nav')).toBeInViewport()
})

test('the manicure responds to touches, keyboard selection, finishes, comparison and export', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  const requests: string[] = []
  page.on('request', (req) => requests.push(req.url()))
  await page.goto('/work/head2toes#interface')
  const demo = page.locator('#interface')
  const preview = demo.getByLabel('Manicure preview')
  await expect(preview).toBeVisible()
  const color = (x: number, y: number) =>
    preview.evaluate(
      (canvas: HTMLCanvasElement, [x, y]) =>
        Array.from(
          canvas.getContext('2d')!.getImageData(canvas.width * x, canvas.height * y, 1, 1).data,
        ),
      [x, y],
    )
  const first = await color(0.11, 0.34)
  const third = await color(0.449, 0.67)
  const bounds = (await preview.boundingBox())!
  await preview.click({ position: { x: bounds.width * 0.449, y: bounds.height * 0.67 } })
  await expect(demo.getByLabel('Nail 3', { exact: true })).toHaveAttribute('aria-pressed', 'true')
  await demo.getByLabel('After Hours').click()
  await expect.poll(() => color(0.449, 0.67)).not.toEqual(third)
  expect(await color(0.11, 0.34)).toEqual(first)
  await demo.getByLabel('After Hours').press('ArrowRight')
  await expect(demo.locator('.shade-controls h3')).toHaveText('Bubbles Only')
  await demo.getByLabel('Sunset').click()
  await demo.getByText('All nails').click()
  await expect(demo.locator('.shade-controls h3')).toHaveText('Custom mix')
  await demo.getByLabel('Berry Crush').click()
  const gloss = await color(0.15, 0.295)
  await demo.getByRole('button', { name: 'Matte' }).click()
  await expect.poll(() => color(0.15, 0.295)).not.toEqual(gloss)
  await demo.getByRole('button', { name: 'Shimmer' }).click()
  await demo.getByRole('button', { name: 'Before & after' }).click()
  const split = demo.getByRole('slider')
  await split.press('ArrowRight')
  await expect(split).toHaveValue('51')
  await expect(preview).toHaveCSS('clip-path', 'inset(0px 0px 0px 51%)')
  await demo.getByRole('button', { name: 'Done comparing' }).click()
  const download = page.waitForEvent('download')
  await demo.getByRole('button', { name: 'Save look' }).click()
  expect((await download).suggestedFilename()).toBe('head2toes-manicure.jpg')
  expect(requests.some((url) => url.includes('/try-on/'))).toBe(false)
  await demo.getByLabel('Reset demo').click()
  await expect(demo.locator('.shade-controls h3')).toHaveText('Bubbles Only')
})

test('personal photos are segmented locally, can be removed and leave the sample usable on failure', async ({
  page,
}) => {
  await page.goto('/work/head2toes#interface')
  const demo = page.locator('#interface')
  const file = demo.getByLabel('Hand photo', { exact: true })
  await expect(demo.locator('input[type=file]')).toHaveCount(1)
  await expect(demo.getByRole('group', { name: 'Photo tools' }).getByRole('button')).toHaveCount(3)
  await expect(demo.getByRole('button', { name: 'Use my photo' })).toHaveCount(1)
  const uploads: string[] = []
  page.on('request', (req) => {
    if (
      req.method() !== 'GET' ||
      (!req.url().startsWith('blob:') &&
        !req.url().startsWith('data:') &&
        !req.url().startsWith('http://127.0.0.1:3000/'))
    )
      uploads.push(req.url())
  })
  await file.setInputFiles('public/assets/head2toes/hand.png')
  await expect(demo.getByText('Use sample hand', { exact: true })).toBeVisible({ timeout: 20000 })
  await expect(demo.locator('.nail-options button')).toHaveCount(5)
  await demo.getByText('Use sample hand', { exact: true }).click()
  await expect(demo.getByText('Use sample hand', { exact: true })).toHaveCount(0)
  await file.setInputFiles({
    name: 'invalid.png',
    mimeType: 'image/png',
    buffer: Buffer.from('bad'),
  })
  await expect(demo.locator('.shade-controls small[role=status]')).toContainText(
    'Couldn’t read this photo',
  )
  await expect(demo.getByLabel('Manicure preview')).toBeVisible()
  expect(uploads).toEqual([])
})

test('Two Connect and EE show the full-stack role on mobile and desktop', async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/about')
    for (const name of ['Two Connect', 'EE-Institution']) {
      const summary = page.locator('.timeline summary').filter({ hasText: name })
      await expect(summary.locator('span').last()).toHaveText('Full-stack developer')
    }
  }
})

test('Rings edition follows the homepage shortcut, direct links and case navigation', async ({
  page,
}) => {
  await page.goto('/')
  const crm = page.getByRole('button', { name: 'Gym CRM' })
  await crm.click()
  await page.getByRole('link', { name: 'Explore Rings report' }).click()
  await expect(page).toHaveURL('/work/rings#gym-crm-interface')
  const demo = page.locator('#interface')
  await expect(demo.locator('.demo-head')).toBeInViewport()
  await expect(demo.locator('.gym-stage')).toBeVisible()
  await page.reload()
  await expect(demo.locator('h2')).toHaveText('Inside the gym CRM')
  await expect(demo.locator('.device')).toHaveCount(0)
  await expect(crm).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Member app' }).click()
  await expect(demo.locator('.device')).toBeVisible()
  await expect(demo.locator('h2')).toHaveText('Anatomy of a booking')
  await crm.click()
  await expect(page).toHaveURL('/work/rings#gym-crm')
  await page.getByText('My role', { exact: true }).first().click()
  await expect(page).toHaveURL('/work/rings#gym-crm-notes')
  await page.getByRole('link', { name: 'Try demo' }).click()
  await expect(page).toHaveURL('/work/rings#gym-crm-interface')
  await expect(demo.locator('.demo-head')).toBeInViewport()
  await expect(demo.locator('.gym-stage')).toBeVisible()
  await page.goBack()
  await expect(crm).toHaveAttribute('aria-pressed', 'true')
  await expect(demo.locator('.device')).toHaveCount(0)
})

test('the offer map, savings and nearest offer follow the card and radius', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/work/offerly#interface')
  const demo = page.locator('#interface')
  await expect(demo.getByText('£40.50')).toBeVisible()
  await page.setViewportSize({ width: 320, height: 740 })
  const markers = await demo
    .locator('.streets button')
    .evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().toJSON()))
  for (let index = 0; index < markers.length; index++) {
    const marker = markers[index]
    for (const other of markers.slice(index + 1)) {
      expect(
        marker.right <= other.left ||
          marker.left >= other.right ||
          marker.bottom <= other.top ||
          marker.top >= other.bottom,
      ).toBe(true)
    }
  }
  await demo.getByText(/Save £4.50 more/).click()
  await expect(demo.getByText('£36.00')).toBeVisible()
  await expect(demo.getByText('Shopping')).toBeVisible()
  await demo.getByRole('button', { name: 'Dover Lane on map' }).click()
  await expect(demo.getByText('£90.00')).toBeVisible()
  await demo.getByRole('slider').press('Home')
  await expect(demo.getByText(/No matches/)).toBeVisible()
  await expect(demo.locator('.streets button')).toHaveCount(0)
  await demo.getByText('Include nearest offer').click()
  await expect(demo.locator('.streets button')).toHaveCount(1)
  await demo.getByRole('slider').press('End')
  await expect(demo.getByText('Lunch')).toBeVisible()
  await expect(demo.getByText('Coffee')).toHaveCount(0)
})

test('desktop and mobile demo layouts keep choices visible', async ({ page }) => {
  for (const project of featured) {
    await page.goto('/work/' + project.slug + '#interface')
    for (const width of [320, 390, 701, 800, 801, 820, 1041, 1440]) {
      await page.setViewportSize({ width, height: 820 })
      await expect(page.locator('.story h1')).toHaveText(project.title)
      const overflow = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll(
            'body,.demo-head,.workbench,.console,.stage,.pick-list button,.studio-settings,.day-strip,.report-filter,.selection,.case-nav',
          ),
        )
          .filter((el) => el.scrollWidth > el.clientWidth + 3)
          .map((el) => el.className),
      )
      expect(overflow, project.title + ' at ' + width).toEqual([])
    }
  }
})

test('navigation lands at the destination without a splash screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.locator('#offerly .project-preview').click()
  await expect(page).toHaveURL(/work\/offerly$/)
  await expect(page.locator('.case-nav')).toBeInViewport()
  await page.getByText('Try demo').click()
  await expect(page.locator('.demo-head')).toBeInViewport()
  await page.getByRole('link', { name: 'About', exact: true }).click()
  await expect(page.locator('.curtain,.chapter,.sky')).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
  await page.getByRole('navigation').getByText('Contact').click()
  await expect(page.getByLabel('Your name')).toBeVisible()
})

test('Back returns to the same project in the homepage index', async ({ page }) => {
  await page.goto('/')
  const offerly = page.getByRole('link', { name: /^Offerly —/ })
  await offerly.click()
  await expect(page).toHaveURL(/work\/offerly$/)
  await expect(page.getByRole('link', { name: 'All projects' })).toBeInViewport()
  await page.goBack()
  await expect(offerly).toBeInViewport()
})

test('the project index and Rings selector lead to the corresponding work', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  const index = page.getByRole('navigation', { name: 'Jump to project' })
  const crm = page.getByRole('button', { name: 'Gym CRM' })
  await expect(crm).toBeInViewport({ ratio: 1 })
  await index.getByText('Two Connect').click()
  await expect(page.locator('#two-connect .film-open')).toBeInViewport({ ratio: 1 })
  await expect(index.getByText('Two Connect')).toHaveAttribute('aria-current', 'location')
  await index.getByText('Rings').click()
  await crm.click()
  await page.getByRole('link', { name: 'Rings — case study' }).click()
  await expect(page).toHaveURL(/work\/rings#gym-crm$/)
  await expect(crm).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.case-nav')).toBeInViewport()
  await expect(page.getByText('Weekly profit and loss')).toBeVisible()
})

test('all 18 scenes and the loop seam open the related product screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const project of featured) {
    await page.goto('/work/' + project.slug)
    for (const edition of project.editions) {
      if (project.editions.length > 1)
        await page.getByRole('button', { name: edition.name }).click()
      const video = page.locator('.film video')
      await expect(video).toHaveJSProperty('videoWidth', 1920)
      await expect(video).toHaveJSProperty('duration', 12)
      await page.getByRole('button', { name: 'Pause ' + project.title + ' preview' }).click()
      const keys = edition.scenes ?? edition.shots.map(([key]) => key)
      const times = [1, 5, 9, 11.9]
      for (let i = 0; i < times.length; i++) {
        const time = times[i]
        await video.evaluate((v: HTMLVideoElement, t) => {
          v.currentTime = t
        }, time)
        await page.locator('.film-open').click()
        const frame = page.getByRole('dialog').getByRole('img')
        const key = keys[i === 3 && edition.portrait ? 2 : i % 3]
        await expect(frame).toHaveJSProperty(
          'src',
          new URL(
            '/assets/' +
              edition.folder +
              (edition.portrait ? '/iphone/' : '/screens/') +
              key +
              '.webp',
            page.url(),
          ).href,
        )
        await frame.evaluate((el: HTMLImageElement) => el.decode())
        await page.keyboard.press('Escape')
      }
    }
  }
})

test('the controls stay below the picture on phones, laptops and in fullscreen', async ({
  page,
}) => {
  await page.goto('/work/rings')
  const film = page.locator('.film')
  async function checkLayout() {
    expect(
      await film.evaluate((el) => {
        const video = el.querySelector('video')!
        const picture = video.getBoundingClientRect()
        const controls = el.querySelector('.film-controls')!.getBoundingClientRect()
        return (
          getComputedStyle(video).objectFit === 'contain' &&
          controls.top >= picture.bottom - 1 &&
          controls.bottom <= el.getBoundingClientRect().bottom + 1
        )
      }),
    ).toBe(true)
  }
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 720 })
    await checkLayout()
  }
  await page.getByRole('button', { name: 'Fullscreen Rings preview' }).click()
  await expect(page.locator('.film:fullscreen')).toHaveCount(1)
  await checkLayout()
  await film.locator('.film-open').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.locator('.film:fullscreen')).toHaveCount(0)
})

test('the archive and every gallery load complete captures independently of the films', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/work')
  async function checkImages(selector: string) {
    const images = page.locator(selector)
    expect(await images.count()).toBeGreaterThan(0)
    await images.evaluateAll((nodes) =>
      nodes.forEach((node) => {
        ;(node as HTMLImageElement).loading = 'eager'
      }),
    )
    await expect
      .poll(() =>
        images.evaluateAll((nodes) =>
          nodes.every(
            (node) =>
              node instanceof HTMLImageElement &&
              node.complete &&
              node.naturalWidth > 0 &&
              getComputedStyle(node).objectFit === 'contain',
          ),
        ),
      )
      .toBe(true)
  }
  await checkImages('.archive-row img')
  for (const project of featured) {
    await page.goto('/work/' + project.slug)
    for (const edition of project.editions) {
      if (project.editions.length > 1)
        await page.getByRole('button', { name: edition.name }).click()
      if (edition.shots.length > 6)
        await page.getByRole('button', { name: /View all .* screens/ }).click()
      await expect(page.locator('.proof img')).toHaveCount(edition.shots.length)
      await checkImages('.proof img')
      const transparent = await page.locator('.proof').evaluateAll((screens) => {
        const root = document.documentElement
        const dark = root.classList.contains('dark')
        const result = [false, true].every((theme) => {
          root.classList.toggle('dark', theme)
          return screens.every((screen) => {
            const style = getComputedStyle(screen)
            return style.backgroundImage === 'none' && style.backgroundColor === 'rgba(0, 0, 0, 0)'
          })
        })
        root.classList.toggle('dark', dark)
        return result
      })
      expect(transparent, edition.folder).toBe(true)
      expect(
        await page
          .locator('.thumbs')
          .evaluate(
            (el) =>
              document.documentElement.scrollWidth <= innerWidth + 1 &&
              (el.scrollWidth <= el.clientWidth + 1 || getComputedStyle(el).overflowX === 'auto'),
          ),
      ).toBe(true)
      for (const [key, caption] of edition.shots) {
        const button = page.locator('.thumbs').getByRole('button', { name: caption, exact: true })
        await expect(button.locator('img')).toHaveJSProperty(
          'src',
          new URL(
            '/assets/' +
              edition.folder +
              (edition.portrait ? '/iphone-thumbnails/' : '/thumbnails/') +
              key +
              '.webp',
            page.url(),
          ).href,
        )
        await button.click()
        const frame = page.locator('dialog .frame')
        await frame.evaluate((el: HTMLImageElement) => el.decode())
        await expect(frame).toHaveJSProperty(
          'src',
          new URL(
            '/assets/' +
              edition.folder +
              (edition.portrait ? '/iphone/' : '/screens/') +
              key +
              '.webp',
            page.url(),
          ).href,
        )
        const mockup = page.locator(edition.portrait ? 'dialog .iphone' : 'dialog .macbook')
        await expect(mockup).toBeInViewport({ ratio: 0.99 })
        if (edition.portrait)
          expect(
            await frame.evaluate((el: HTMLImageElement) => el.naturalHeight / el.naturalWidth),
          ).toBeGreaterThan(1.8)
        await page.getByLabel('Zoom image').click()
        await expect(frame).toHaveJSProperty(
          'src',
          new URL('/assets/' + edition.folder + '/screens/' + key + '.webp', page.url()).href,
        )
        await frame.evaluate((el: HTMLImageElement) => el.decode())
        await page.keyboard.press('Escape')
      }
    }
  }
})

test('contact offers direct email and preserves the message when changing topics', async ({
  page,
}) => {
  await page.goto('/contact')
  const form = page.getByRole('form', { name: 'Email draft' })
  await expect(page.locator('.direct-email a')).toHaveAttribute('href', 'mailto:contact@stavio.dev')
  await form.getByLabel('Your name').fill('   ')
  await form.getByLabel('Email address').fill('demo@example.com')
  const message = form.getByRole('textbox', { name: 'Message' })
  await message.fill('Test message')
  await form.getByRole('button', { name: 'AI internship' }).click()
  await expect(message).toHaveValue('Test message')
  await expect(message).toHaveAttribute('placeholder', /researching/)
  expect(await form.evaluate((el: HTMLFormElement) => el.checkValidity())).toBe(false)
  await form.getByLabel('Your name').fill('Demo')
  expect(await form.evaluate((el: HTMLFormElement) => el.checkValidity())).toBe(true)
})

test('opening a Rings edition link dismisses the previous zoomed gallery', async ({ page }) => {
  await page.goto('/work/rings')
  await page.getByRole('button', { name: 'Gym discovery' }).click()
  await page.getByLabel('Zoom image').click()
  await expect(page.locator('.stage.zoom')).toBeVisible()
  await page.goto('/work/rings#gym-crm')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Gym CRM' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByRole('button', { name: 'Revenue mix' }).click()
  await expect(page.locator('dialog .macbook')).toBeVisible()
})

test('the project sculpture responds to the index and respects reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  const form = page.locator('.sculpture')
  await expect(form.locator('img')).toBeVisible()
  await page.locator('.project-index a').nth(1).hover()
  await expect(form).toHaveAttribute('data-form', '1')
  await expect(form.locator('canvas')).not.toBeVisible()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await form.hover()
  const supported = await page.evaluate(
    () => !!document.createElement('canvas').getContext('webgl2'),
  )
  if (supported) {
    await expect(form.locator('canvas')).toBeVisible()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(form.locator('canvas')).not.toBeVisible()
  }
  await expect(form.locator('img')).toBeVisible()
})

test('homepage demo shortcuts open the matching interactive section', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const item of projects) {
    await page.goto('/')
    await page.getByRole('link', { name: 'Try ' + item.title + ' demo' }).click()
    await expect(page).toHaveURL('/work/' + item.slug + '#interface')
    await expect(page.locator('.demo-head')).toBeInViewport()
  }
})

test('keyboard seeking shows the related screen without enabling autoplay', async ({ page }) => {
  await page.goto('/')
  const player = page.locator('#rings video')
  await expect(player.locator('source').first()).toBeAttached()
  const seek = page.getByRole('slider', { name: 'Seek Rings preview in seconds' })
  await seek.press('End')
  await expect
    .poll(() => player.evaluate((video: HTMLVideoElement) => video.readyState))
    .toBeGreaterThan(0)
  await seek.press('Home')
  for (let i = 0; i < 4; i++) await seek.press('PageUp')
  await expect
    .poll(() => player.evaluate((video: HTMLVideoElement) => video.currentTime))
    .toBeCloseTo(4.8, 1)
  await expect(player).toHaveJSProperty('paused', true)
  await page.getByRole('button', { name: 'View Rings screens' }).click()
  await expect(page.getByRole('dialog').getByRole('img')).toHaveAttribute(
    'alt',
    'Rings — Class booking',
  )
})

test('Rings controls cycle through all layers with WebGL unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type.startsWith('webgl') ? null : Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.goto('/work/rings#interface')
  const stage = page.locator('.device-stage')
  await expect(stage.locator('img')).toBeVisible()
  await expect(stage.locator('img')).toHaveAttribute('src', '/assets/rings/iphone/book.webp')
  await stage.getByLabel('Previous layer').click()
  await expect(stage).toContainText('Delivery')
  for (let i = 0; i < 7; i++) {
    await stage.getByLabel('Next layer').click()
    await expect(page.locator('#layer-' + i)).toBeVisible()
    await expect(page.locator('.layers button').nth(i)).toHaveAttribute('aria-expanded', 'true')
  }
})

test('the phone work picker scrolls and moves focus to the selected project', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const picker = page.getByRole('combobox', { name: 'Jump to project' })
  await picker.selectOption('ee-institution')
  await expect(page.locator('#ee-institution .project-preview')).toBeFocused()
  await expect(page.locator('#ee-institution video')).toBeInViewport({ ratio: 1 })
})
