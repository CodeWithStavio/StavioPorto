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
  await expect(page).toHaveURL('/work/rings')
  await page.getByRole('button', { name: 'Gym CRM' }).click()
  await expect(page).toHaveURL('/work/rings#gym-crm')
  await page.reload()
  await expect(page).toHaveURL(/work\/rings#gym-crm$/)
  const trigger = page.getByRole('button', { name: 'Enlarge preview', exact: true })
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

test('the named résumé downloads consistently from the header and About', async ({ page }) => {
  await page.goto('/about')
  await expect(page.locator('footer .fine a')).toHaveCount(0)
  const link = page.locator('.site-head .cv')
  await expect(link).toHaveAccessibleName(/Mustafa Alhassny.*Download résumé/)
  await expect(link.locator('.cv-name')).toBeVisible()
  await expect(link.locator('.cv-name')).toContainText('Mustafa Alhassny')
  for (const width of [320, 360, 390, 611, 700, 701, 1010, 1011, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const collision = await page.locator('.site-head').evaluate((el) => {
      const parts = Array.from(el.querySelectorAll('a,button')).map((t) =>
        t.getBoundingClientRect(),
      )
      return parts.some(
        (r, i) =>
          r.right > innerWidth ||
          parts
            .slice(i + 1)
            .some(
              (b) => r.right > b.left && b.right > r.left && r.bottom > b.top && b.bottom > r.top,
            ),
      )
    })
    expect(collision, 'header at ' + width).toBe(false)
  }
  for (const item of [link, page.locator('main a[download]')]) {
    const [download] = await Promise.all([page.waitForEvent('download'), item.click()])
    expect(download.suggestedFilename()).toBe('MUSTAFA ALHASSNY.PDF')
    expect(await download.failure()).toBeNull()
  }
})

test('mobile navigation preserves archive filters and stays dark across pages', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Main' })
  for (const name of ['Home', 'Work', 'About', 'Contact']) {
    await expect(nav.getByRole('link', { name })).toBeInViewport()
  }
  const download = page
    .getByRole('banner')
    .getByRole('link', { name: /Mustafa Alhassny.*Download résumé/ })
  await expect(download.getByText('CV', { exact: true })).toBeInViewport()
  await expect(download).toHaveAttribute('href', '/resume.pdf')
  await nav.getByText('Work').click()
  await expect(page.locator('.archive-row')).toHaveCount(projects.length)
  await page.getByRole('button', { name: 'Research' }).click()
  await expect(page.locator('.archive-row')).toHaveCount(2)
  await page.locator('.archive-row').first().click()
  await expect(page).toHaveURL(/work\/wave$/)
  await page.goBack()
  await expect(page.locator('.archive-row')).toHaveCount(2)
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await expect(page.getByLabel('Switch light and dark themes')).toHaveCount(0)
  await page.goto('/lab')
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await expect(page.locator('.list-item')).toHaveCount(2)
  expect((await page.request.get('/resume.pdf')).headers()['content-type']).toContain(
    'application/pdf',
  )
})

test('one project link opens the case study and its booking controls with the keyboard', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('.project-link')).toHaveCount(featured.length)
  await expect(page.locator('.film-jump')).toHaveCount(0)
  await page.locator('.project-link').first().focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/work\/rings$/)
  await page.getByText('Try demo').click()
  await expect(page.locator('.demo-head')).toBeInViewport()
  const spin = page.getByRole('button', { name: /Evening Spin/ })
  await spin.press('Enter')
  await expect(spin).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.pass-stub')).toContainText('7 PM')
  await page.getByRole('button', { name: 'Confirm booking' }).press('Space')
  await expect(page.locator('.booking-success')).toContainText('Tariq Sabbagh')
})

test('the order matrix keeps the store and day across metrics and exports the weekly sample', async ({
  page,
}) => {
  await page.goto('/?project=two-connect#interface')
  await expect(page).toHaveURL(/work\/two-connect#interface$/)
  const demo = page.getByRole('region', { name: 'Interactive demo' })
  await expect(page.locator('.demo-head')).toBeInViewport()
  await expect(demo.locator('.selection')).toContainText('Clay House')
  await expect(demo.locator('.report-note')).toContainText('26.4%')
  await expect(demo.getByRole('table').getByRole('button')).toHaveCount(49)
  const matrix = demo.getByRole('table')
  await matrix.getByRole('button', { name: /Clay House · 21 Dec/ }).press('ArrowDown')
  await expect(matrix.getByRole('button', { name: /Fennel · 21 Dec/ })).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await demo.getByRole('button', { name: 'Check mapping' }).click()
  await expect(demo.getByRole('status')).toContainText('Retry is blocked')
  await demo.locator('.metric-switch button').last().click()
  await expect(demo.locator('.selection')).toContainText('Clay House')
  await expect(demo.locator('.selection')).toContainText('21 Dec')
  await demo.getByRole('button', { name: 'Peak · 18' }).click()
  await expect(demo.locator('.selection')).toContainText('Mira Home')
  await demo.getByRole('button', { name: /Noura Studio · 19 Dec/ }).click()
  await expect(demo.locator('.report')).not.toHaveAttribute('dir', 'rtl')
  await expect(demo.locator('.selection')).toContainText('Noura Studio')
  await expect(demo.locator('.selection')).toContainText('19 Dec')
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
  await page.getByRole('link', { name: /Next project Head2Toes/ }).click()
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
        new URL(req.url()).origin !== new URL(page.url()).origin)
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
      const employer = page.locator('.timeline-employer').filter({
        has: page.getByRole('heading', { name, exact: true }),
      })
      await expect(employer.locator('summary .role-title')).toHaveText('Full-stack developer')
    }
  }
})

test('Rings edition follows the homepage shortcut, direct links and case navigation', async ({
  page,
}) => {
  await page.goto('/')
  const crm = page.getByRole('button', { name: 'Gym CRM' })
  await page.getByRole('link', { name: 'Explore Rings report' }).click()
  await expect(page).toHaveURL('/work/rings#gym-crm-interface')
  const demo = page.locator('#interface')
  await expect(demo.locator('.demo-head')).toBeInViewport()
  await expect(demo.locator('.gym-stage')).toBeVisible()
  await page.reload()
  await expect(demo.locator('h2')).toHaveText('Clear the waitlist')
  await expect(demo.locator('.member-pass')).toHaveCount(0)
  await expect(crm).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Member app' }).click()
  await expect(demo.locator('.member-pass')).toBeVisible()
  await expect(demo.locator('h2')).toHaveText('Book a class')
  await crm.click()
  await expect(page).toHaveURL('/work/rings#gym-crm')
  await page.getByText('My role', { exact: true }).first().click()
  await expect(page).toHaveURL('/work/rings#gym-crm-notes')
  await page.getByRole('link', { name: 'Explore report' }).click()
  await expect(page).toHaveURL('/work/rings#gym-crm-interface')
  await expect(demo.locator('.demo-head')).toBeInViewport()
  await expect(demo.locator('.gym-stage')).toBeVisible()
  await page.goBack()
  await expect(crm).toHaveAttribute('aria-pressed', 'true')
  await expect(demo.locator('.member-pass')).toHaveCount(0)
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
  await expect(demo.getByText('Shopping · 740 m')).toBeVisible()
  await demo.getByRole('button', { name: 'Dover Lane on map' }).click()
  await expect(demo.getByText('£90.00')).toBeVisible()
  await demo.getByRole('slider').press('Home')
  await expect(demo.getByText(/No matches/)).toBeVisible()
  await expect(demo.locator('.streets button')).toHaveCount(0)
  await demo.getByText('Include nearest offer').click()
  await expect(demo.locator('.streets button')).toHaveCount(1)
  await demo.getByRole('slider').press('End')
  await expect(demo.getByText('Lunch · 320 m')).toBeVisible()
  await expect(demo.getByText('Coffee · 180 m')).toHaveCount(0)
})

test('desktop and mobile demo layouts keep choices visible', async ({ page }) => {
  for (const project of featured) {
    await page.goto('/work/' + project.slug + '#interface')
    for (const width of [320, 390, 701, 800, 801, 820, 1041, 1440]) {
      await page.setViewportSize({ width, height: 820 })
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.title)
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
  await page.locator('#offerly .project-link').click()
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

test('the Rings case study shows the right device for each edition', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  await page.getByRole('link', { name: 'Rings — case study' }).click()
  await expect(page.locator('.device-art > img')).toHaveCount(3)
  const crm = page.getByRole('button', { name: 'Gym CRM' })
  await crm.click()
  await expect(page.locator('.device-art .macbook')).toBeVisible()
  await expect(page).toHaveURL(/work\/rings#gym-crm$/)
  await expect(crm).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.case-nav')).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Branch performance', exact: true })).toBeVisible()
})

test('the archive and every gallery load complete captures', async ({ page }) => {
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
              getComputedStyle(node).objectFit ===
                (node.classList.contains('scene') ? 'cover' : 'contain'),
          ),
        ),
      )
      .toBe(true)
  }
  await checkImages('.archive-row img')
  await expect(page.locator('.archive-row')).toHaveCount(projects.length)
  await page.getByRole('button', { name: 'Research', exact: true }).click()
  await expect(page.locator('.archive-row')).toHaveCount(2)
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
        return screens.every((screen) => {
          const style = getComputedStyle(screen)
          return style.backgroundImage === 'none' && style.backgroundColor === 'rgba(0, 0, 0, 0)'
        })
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
              (edition.portrait && !edition.storeListing ? '/iphone-thumbnails/' : '/thumbnails/') +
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
              (edition.portrait && !edition.storeListing ? '/iphone/' : '/screens/') +
              key +
              '.webp',
            page.url(),
          ).href,
        )
        const mockup = page.locator(edition.portrait ? 'dialog .iphone' : 'dialog .macbook')
        await expect(mockup).toBeInViewport({ ratio: 0.99 })
        if (edition.storeListing) {
          await expect(frame).toHaveJSProperty('naturalWidth', 1080)
          await expect(frame).toHaveJSProperty('naturalHeight', 1920)
        } else if (edition.portrait)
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

test('contact offers direct email and a draft without topic choices', async ({ page }) => {
  await page.goto('/contact')
  await expect(page.getByRole('heading', { name: 'Write a message' })).toBeVisible()
  await expect(page.locator('.contact-grid details')).toHaveCount(0)
  const form = page.getByRole('form', { name: 'Contact form' })
  await expect(page.locator('.direct-email a')).toHaveAttribute('href', 'mailto:contact@stavio.dev')
  await form.getByLabel('Your name').fill('   ')
  await form.getByLabel('Email address').fill('demo@example.com')
  const message = form.getByRole('textbox', { name: 'Message' })
  await message.fill('Test message')
  await expect(form.locator('.topics')).toHaveCount(0)
  await expect(message).toHaveValue('Test message')
  await expect(message).toHaveAttribute('placeholder', /discuss/)
  expect(await form.evaluate((el: HTMLFormElement) => el.checkValidity())).toBe(false)
  await form.getByLabel('Your name').fill('Demo')
  expect(await form.evaluate((el: HTMLFormElement) => el.checkValidity())).toBe(true)
})

test('opening a Rings edition link dismisses the previous zoomed gallery', async ({ page }) => {
  await page.goto('/work/rings')
  await page.getByRole('button', { name: 'Class discovery', exact: true }).click()
  await page.getByLabel('Zoom image').click()
  await expect(page.locator('.stage.zoom')).toBeVisible()
  await page.goto('/work/rings#gym-crm')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Gym CRM' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByRole('button', { name: 'Booking register' }).click()
  await expect(page.locator('dialog .macbook')).toBeVisible()
})

test('dashboard inspection enlarges detail only with a fine pointer and motion enabled', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  const panel = page.locator('.highlight [data-product="two-connect"] .product-layer')
  const lens = panel.locator('.detail-lens')
  await panel.scrollIntoViewIfNeeded()
  await panel.hover()
  await expect(lens).toBeHidden()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await panel.hover()
  await expect(lens).toHaveCSS('opacity', '1')
  await panel.hover({ position: { x: 50, y: 42 } })
  const x = await panel.evaluate((el) => parseFloat(el.style.getPropertyValue('--x')))
  expect(x).toBeGreaterThan(0)
  expect(x).toBeLessThan(30)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(lens).toBeHidden()
  await panel.click()
  await expect(page).toHaveURL('/work/two-connect')
})

test('work demo shortcuts open the matching interactive section', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const item of projects) {
    await page.goto('/work')
    await page.getByRole('link', { name: item.title + ' interactive demo' }).click()
    await expect(page).toHaveURL('/work/' + item.slug + '#interface')
    await expect(page.locator('.demo-head')).toBeInViewport()
  }
})

test('Rings can issue and reset a pass with WebGL unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type.startsWith('webgl') ? null : Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.goto('/work/rings#interface')
  const demo = page.locator('#interface')
  await demo.getByRole('button', { name: /Add towel/ }).click()
  await demo.getByRole('button', { name: 'Confirm booking' }).click()
  await expect(demo.locator('.member-pass')).toHaveAttribute('data-issued', 'true')
  await expect(demo.locator('.booking-wallet')).toContainText('1.97 credits')
  await demo.getByRole('button', { name: 'Reset demo' }).click()
  await expect(demo.locator('.member-pass')).toHaveAttribute('data-issued', 'false')
  await expect(demo.locator('.booking-wallet')).toContainText('6.00 credits')
})

test('the phone case link opens its project and Back restores the same link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const link = page.locator('#ee-institution .project-link')
  await link.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/work/ee-institution')
  await expect(page.locator('.device-preview')).toBeInViewport()
  await page.goBack()
  await expect(link).toBeInViewport()
})
