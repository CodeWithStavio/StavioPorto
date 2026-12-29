import { expect, test } from '@playwright/test'
import { featured, profile, projects } from '../src/constants'

test('full-width showcases link to each case and demo without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/')
  const cards = page.locator('.highlight')
  await expect(cards).toHaveCount(featured.length)
  await expect(page.locator('.opening canvas, img[src*="/volumes/"]')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: profile.name })).toBeVisible()
  await expect(page.locator('video,.theatre,.preview-launch')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Project films' })).toHaveCount(0)
  await expect(page.locator('a[href^="/films/"]')).toHaveCount(0)
  for (const item of featured) {
    const card = cards.filter({ has: page.locator('[data-product="' + item.slug + '"]') })
    await card.locator('.project-link').focus()
    await expect(card.locator('.focus-image')).toBeVisible()
    await expect(page.locator('.focus-image:visible')).toHaveCount(featured.length)
    await expect(card).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    const frame = (await card.locator('.focus-image').boundingBox())!
    expect(frame.x).toBe(0)
    expect(frame.width).toBe(await page.evaluate(() => document.documentElement.clientWidth))
    await expect(card.locator('.product-layer img')).toBeVisible()
    await expect(card.locator('.project-link')).toHaveAttribute('href', '/work/' + item.slug)
    await expect(card.locator('.quick-demo')).toHaveAttribute(
      'href',
      '/work/' + item.slug + '#interface',
    )
    await expect(card.locator('.project-actions a')).toHaveCount(2)
    await card
      .locator('img')
      .first()
      .evaluate((el: HTMLImageElement) => el.decode())
  }
  await page.getByRole('link', { name: 'All ' + projects.length + ' projects' }).click()
  await expect(page.locator('.archive-row')).toHaveCount(projects.length)
})

test('featured actions keep neutral colors and stable touch targets on hover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('.enter')).toHaveCSS('transform', 'none')
  for (const item of featured) {
    await page.mouse.move(0, 0)
    const card = page.locator('#' + item.slug)
    const action = card.locator('.case-action')
    await expect(card.locator('.project-meta')).toContainText(item.subject)
    await expect(card.locator('.quick-demo')).toHaveText('Try demo')
    await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const background = await action.evaluate((el) => getComputedStyle(el).backgroundColor)
    const rgb = background.match(/\d+/g)!.map(Number)
    expect(Math.max(...rgb) - Math.min(...rgb)).toBeLessThanOrEqual(3)
    const before = (await action.boundingBox())!
    expect(before.height).toBeGreaterThanOrEqual(44)
    await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2)
    await expect(action).toHaveCSS('background-color', background)
    await expect(action.locator('svg').last()).toHaveCSS('translate', '0px')
    expect(await action.boundingBox()).toEqual(before)
  }
})

test('the hero and navigation fill the first screen and link to the work below', async ({
  page,
}) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const work = page.getByRole('link', { name: 'View work', exact: true })
  await expect(page.locator('#selected')).toHaveCSS('border-top-width', '0px')
  await expect(page.locator('.introduction')).toHaveCSS('border-bottom-width', '0px')
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [844, 390],
    [768, 1024],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    const start = (await page.locator('#selected').boundingBox())!.y
    expect(Math.abs(start - height), width + 'px').toBeLessThan(1)
    await expect(work).toBeInViewport({ ratio: 0.99 })
  }
  await work.click()
  await expect(page.locator('#selected')).toBeInViewport()
  await expect(page.locator('#rings .case-action')).toBeInViewport()
})

test('phone hero artwork scrolls out above the copy when entering Selected work', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('.backdrop canvas')).toBeHidden()
  const glass = page.locator('.phone-glass span').first()
  const art = await glass.evaluate((node) => getComputedStyle(node).backgroundImage)
  expect(art).toContain('glass-stavio.webp')
  const left = () => glass.evaluate((node) => node.getBoundingClientRect().left)
  const rest = await left()
  let midExit: number | undefined
  const top = await page.locator('.intro-content').evaluate((node) => node.getBoundingClientRect().top)
  for (const y of [65, 200, 400, 680, 950, 330, 65, 0]) {
    const positions = await page.evaluate(async (scroll) => {
      window.scrollTo({ top: scroll, behavior: 'instant' })
      await new Promise(requestAnimationFrame)
      return ['.intro-content', '#selected'].map((selector) =>
        document.querySelector(selector)!.getBoundingClientRect().top + scrollY,
      )
    }, y)
    expect(positions[0]).toBeCloseTo(top, 0)
    expect(positions[1]).toBeCloseTo(664, 0)
    if (y === 65) {
      if (midExit !== undefined) await expect.poll(left).toBeCloseTo(midExit, 1)
      else {
        await expect.poll(left).toBeGreaterThan(rest)
        midExit = await left()
        // The native exit should keep running without writing per-frame
        // progress into the hero when the browser supports scroll timelines.
        const progress = await glass.evaluate((node) => {
          const box = getComputedStyle(node.parentElement!)
          return [box.getPropertyValue('--native-exit'), box.getPropertyValue('--glass-travel')]
        })
        if (progress[0].trim() === '1') expect(Number(progress[1])).toBe(0)
      }
    }
  }
  await expect.poll(left).toBeCloseTo(rest, 1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'instant' }))
  await expect.poll(left).toBeCloseTo(rest, 1)
})

test('the home shortcuts lead to the first project and a single footer contact link', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'About me' })).toHaveAttribute('href', '/about')
  await page.getByRole('link', { name: 'Selected work' }).click()
  await expect(page.locator('#rings .case-action')).toBeInViewport()
  const intro = page.locator('.introduction')
  await expect(intro.getByRole('link', { name: 'Currently at Two Connect' })).toHaveAttribute(
    'href',
    '/work/two-connect',
  )
  await expect(intro.getByRole('link', { name: 'Get in touch' })).toHaveAttribute('href', '/contact')
  const contact = page.locator('footer').getByRole('link', { name: 'Get in touch' })
  await expect(contact).toHaveCount(1)
  await expect(contact).toHaveAttribute('href', '/contact')
  await contact.click()
  await expect(page).toHaveURL('/contact')
  await expect(contact).toHaveCount(0)
})

test('the homepage leads directly to a working order investigation', async ({ page }) => {
  await page.goto('/')
  const link = page.getByRole('link', { name: 'Two Connect interactive demo' })
  await link.click()
  await expect(page).toHaveURL('/work/two-connect#interface')
  await expect(page.locator('.demo-head')).toBeInViewport()
  await page.getByRole('button', { name: 'Check mapping' }).click()
  await expect(page.getByText(/No matching item/)).toBeVisible()
  await page.goBack()
  await expect(link).toBeInViewport()
  await page.getByRole('link', { name: 'Two Connect — case study' }).click()
  await expect(page.locator('.device-preview')).toBeInViewport()
})

test('product names and actions do not collide at mobile or grid breakpoints', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 360, 375, 390, 530, 680, 681, 768, 1000, 1001, 1111, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const collisions = await page.locator('.highlight').evaluateAll((cards) =>
      cards
        .filter((card) => {
          const links = card.querySelector('.quick-links')!.getBoundingClientRect()
          const text = card.querySelector('p')!
          const range = document.createRange()
          range.selectNodeContents(text)
          const desc = range.getBoundingClientRect()
          return (
            (links.top < desc.bottom && links.left < desc.right) ||
            links.right > card.getBoundingClientRect().right + 1
          )
        })
        .map((c) => c.querySelector('h3')!.textContent),
    )
    expect(collisions, 'width ' + width).toEqual([])
  }
})

test('a failed product capture falls back to the project scene and retains the case link', async ({
  page,
}) => {
  await page.route('**/two-connect/screens/orders.webp', (route) => route.abort())
  await page.goto('/')
  const two = page.locator('.highlight').nth(1)
  await two.scrollIntoViewIfNeeded()
  await expect(two.locator('img')).toHaveCount(1)
  await expect(two.locator('img')).toHaveAttribute('src', '/scenes/two-connect.webp')
  await two.locator('.project-link').click()
  await expect(page).toHaveURL('/work/two-connect')
})

test('a saved light preference cannot change the site during a project round trip', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'))
  await page.emulateMedia({ colorScheme: 'light' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const opening = page.locator('.opening')
  const foreground = () => opening.evaluate((node) => getComputedStyle(node).color)
  const before = await foreground()
  await expect(page.locator('.theme')).toHaveCount(0)
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(7, 7, 8)')
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await page.locator('#head2toes .project-link').click()
  await expect(page).toHaveURL('/work/head2toes')
  await page.goBack()
  await expect(page.locator('#head2toes')).toBeInViewport()
  expect(await foreground()).toBe(before)
})

test('Head2Toes keeps both iPhone mockups visible independently of the banner photo', async ({ page }) => {
  await page.route('**/assets/head2toes/lacquer.webp', (route) => route.abort())
  await page.goto('/')
  const banner = page.locator('#head2toes .focus-image')
  for (const width of [320, 390, 801, 1440, 2000]) {
    await page.setViewportSize({ width, height: 900 })
    await banner.scrollIntoViewIfNeeded()
    const bounds = (await banner.boundingBox())!
    for (const screen of ['storefront', 'selection']) {
      const phone = banner.locator('img[src$="/iphone/' + screen + '.webp"]')
      await expect(phone).toBeVisible()
      await phone.evaluate((image: HTMLImageElement) => image.decode())
      const box = (await phone.boundingBox())!
      expect(box.height).toBeGreaterThan(bounds.height * 0.55)
      expect(box.y).toBeGreaterThanOrEqual(bounds.y)
      expect(box.y + box.height).toBeLessThanOrEqual(bounds.y + bounds.height)
    }
  }
})

test('Rings shows the booking and CRM screens together on first render', async ({ page }) => {
  await page.goto('/')
  const banner = page.locator('#rings')
  await expect(banner.getByRole('button')).toHaveCount(0)
  const booking = banner.locator('.product-layer img')
  const report = banner.locator('.rings-dashboard img')
  await expect(booking).toHaveAttribute('src', /\/assets\/rings\/iphone\/book\.webp$/)
  await expect(report).toHaveAttribute('src', /\/assets\/rings-crm\/screens\/branches\.webp$/)
  for (const width of [320, 390, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await banner.scrollIntoViewIfNeeded()
    for (const screen of [booking, report]) {
      await expect(screen).toBeVisible()
      await screen.evaluate((img: HTMLImageElement) => img.decode())
    }
    const phone = (await booking.boundingBox())!
    const crm = (await report.boundingBox())!
    expect(phone.x).toBeGreaterThan(crm.x + crm.width * 0.75)
  }
  await expect(banner.locator('.quick-demo')).toHaveAttribute('href', '/work/rings#interface')
  await expect(banner.getByRole('link', { name: 'Explore Rings report' })).toHaveAttribute(
    'href',
    '/work/rings#gym-crm-interface',
  )
})

test('Work gives each project a compact row with separate case and demo links', async ({
  page,
}) => {
  await page.goto('/work')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('.highlight, .views')).toHaveCount(0)
  const rows = page.locator('.directory-entry')
  await expect(rows).toHaveCount(projects.length)
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const issues = await rows.evaluateAll((entries) =>
      entries
        .filter((entry) => {
          const links = Array.from(entry.querySelectorAll('a'))
          const bounds = links.map((a) => a.getBoundingClientRect())
          return (
            entry.clientHeight > 200 ||
            links.length !== 2 ||
            bounds.some(
              (r, i) =>
                r.height < 44 ||
                r.right > innerWidth ||
                bounds
                  .slice(i + 1)
                  .some(
                    (b) =>
                      r.right > b.left && b.right > r.left && r.bottom > b.top && b.bottom > r.top,
                  ),
            )
          )
        })
        .map((e) => e.id),
    )
    expect(issues, 'directory at ' + width).toEqual([])
  }
})

test('Back restores the Work filter after opening a case', async ({ page }) => {
  await page.goto('/work')
  await page.getByRole('button', { name: 'Research', exact: true }).click()
  await expect(page.locator('.directory-entry')).toHaveCount(2)
  await page.locator('.catalogue a[href="/work/wave"]').click()
  await expect(page).toHaveURL('/work/wave')
  await page.goBack()
  await expect(page.locator('.catalogue .archive-row')).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Research', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('Back returns to the project after opening another case', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('link', { name: 'Two Connect — case study' }).click()
  await expect(page.locator('.device-preview')).toBeInViewport()
  await page.goBack()
  const card = page.locator('.highlight a[href="/work/head2toes"]')
  await card.scrollIntoViewIfNeeded()
  await card.click()
  await expect(page).toHaveURL('/work/head2toes')
  await page.goBack()
  await expect(page.locator('#two-connect')).toBeAttached()
  await expect(card).toBeInViewport()
})

test('featured compositions keep the foreground and lettering apart', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const works = page.locator('[data-showcase]')
  await expect(works).toHaveCount(featured.length)
  for (const width of [320, 390, 768, 800, 801, 1024, 1440, 1920, 2560, 3440]) {
    await page.setViewportSize({ width, height: 900 })
    const issues = await works.evaluateAll((items) => {
      const problems: string[] = []
      const copyLeft = items[0].querySelector('.project-copy')!.getBoundingClientRect().left
      for (const item of items) {
        const frame = item.querySelector('.focus-image')!.getBoundingClientRect()
        const title = item.querySelector('h3')!
        if (Math.abs(item.querySelector('.project-copy')!.getBoundingClientRect().left - copyLeft) > 1) {
          problems.push(title.textContent + ' misaligned with the first project')
        }
        for (const layer of Array.from(
          item.querySelectorAll('.product-layer, .companion, .rings-dashboard'),
        )) {
          const art = layer.getBoundingClientRect()
          if (
            art.top < frame.top - 1 ||
            art.bottom > frame.bottom + 1 ||
            art.left < frame.left - 1 ||
            art.right > frame.right + 1
          ) {
            problems.push(title.textContent + ' clipped')
          }
          for (const label of Array.from(
            item.querySelectorAll('h3, .project-meta, p, .case-action, .quick-links a, p a'),
          )) {
            const range = document.createRange()
            range.selectNodeContents(label)
            const lines = Array.from(range.getClientRects())
            if (
              lines.some(
                (r) =>
                  r.right > art.left &&
                  r.left < art.right &&
                  r.top < art.bottom &&
                  r.bottom > art.top,
              )
            ) {
              problems.push(title.textContent + ' overlaps ' + label.tagName)
            }
          }
        }
      }
      return problems
    })
    expect.soft(issues, 'gallery at ' + width).toEqual([])
  }
})

test('gallery labels, links and copy keep readable contrast in both system color schemes', async ({
  page,
}) => {
  for (const mode of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme: mode })
    await page.goto('/')
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
    const issues = await page.locator('[data-showcase]').evaluateAll((items) => {
      const ctx = document.createElement('canvas').getContext('2d')!
      function luminance(color: string) {
        ctx.fillStyle = '#fff'
        ctx.fillRect(0, 0, 1, 1)
        ctx.fillStyle = color
        ctx.fillRect(0, 0, 1, 1)
        const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data).map((component) => {
          const s = component / 255
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const failures: string[] = []
      for (const item of items) {
        const ground = getComputedStyle(item, '::before').backgroundColor
        for (const label of Array.from(
          item.querySelectorAll('h3, p, .project-meta, .case-action, .quick-links a, p a'),
        )) {
          const style = getComputedStyle(label)
          const bg = luminance(label.matches('.case-action') ? style.backgroundColor : ground)
          const ink = luminance(style.color)
          if ((Math.max(ink, bg) + 0.05) / (Math.min(ink, bg) + 0.05) < 4.5)
            failures.push(item.id + ' ' + label.textContent)
        }
      }
      return failures
    })
    expect(issues, mode).toEqual([])
  }
})

test('technology icons stay labeled and grouped with the relevant role', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const tools = page.getByRole('list', { name: 'Technologies and tools' })
  await expect(tools.getByText('React Native')).toBeVisible()
  await expect(tools.getByText('Expo')).toBeVisible()
  await expect(tools.locator('.tech-mark:visible')).toHaveCount(8)

  await page.goto('/about')
  const lead = page.locator('.timeline details').filter({ hasText: 'Tech Lead' })
  await expect(lead.locator('.tool-list')).toBeHidden()
  await lead.locator('summary').click()
  await expect(lead.locator('.tool-list')).toContainText('Expo')

  await page.goto('/work/rings#notes')
  await page.evaluate(() => document.fonts.ready)
  const role = page.getByRole('complementary', { name: 'My role' })
  const title = role.getByRole('heading', { name: 'Tech Lead' })
  await expect(title).toBeVisible()
  await expect(role.locator('.tool-list li > svg')).toHaveCount(projects[0].tools.length)
  for (const width of [320, 390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const heading = (await title.boundingBox())!
    const list = (await tools.boundingBox())!
    expect(list.y - heading.y - heading.height).toBeLessThan(20)
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width)
  }
})

test('About technology links connect to real project tools without shifting on hover', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/about#technologies')
  await page.evaluate(() => document.fonts.ready)
  await page.locator('.enter').evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((animation) => animation.finished))
  })
  const links = page.locator('.technologies .brand-link')
  await expect(links).toHaveCount(8)
  for (const width of [390, 768, 1151, 1440, 1536, 1920]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    const boxes = await links.evaluateAll((items) =>
      items.map((a) => a.getBoundingClientRect().toJSON()),
    )
    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i]
      expect(box.height).toBeGreaterThanOrEqual(44)
      expect(box.right).toBeLessThanOrEqual(width)
      if (i && boxes[i - 1].top === box.top)
        expect(box.left - boxes[i - 1].right).toBeGreaterThan(8)
    }
  }
  for (const link of await links.all()) {
    const slug = (await link.getAttribute('href'))!.split('/').pop()!.split('#')[0]
    expect(projects.find((project) => project.slug === slug)?.tools).toContain(
      await link.innerText(),
    )
  }
  const react = page.getByRole('link', { name: 'React Native in Rings' })
  await react.scrollIntoViewIfNeeded()
  const before = (await react.boundingBox())!
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2)
  await expect(react.locator('.arrow')).toHaveCSS('opacity', '1')
  await expect(react.locator('.arrow')).toHaveCSS('color', 'rgb(97, 218, 251)')
  await expect(react.locator('.tech-mark')).toHaveCSS('opacity', '0')
  expect(await react.boundingBox()).toEqual(before)
  await page.mouse.move(0, 0)
  await expect(react.locator('.tech-mark')).toHaveCSS('opacity', '1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await react.focus()
  await expect(react.locator('.arrow')).toHaveCSS('opacity', '1')
  await expect(react.locator('span')).toHaveCSS('transition-duration', '0s')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/work/rings#notes')
  await expect(page.locator('#notes .role-title')).toBeInViewport()
})

test('the full technology index is reachable at mobile and desktop sizes', async ({ page }) => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [1440, 820],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const about = page.getByRole('link', { name: 'About me' })
    await expect(about).toBeInViewport({ ratio: 0.99 })
    await about.click()
    await page.locator('#technologies').scrollIntoViewIfNeeded()
    await expect(page.locator('#technologies')).toBeInViewport()
    const index = page.locator('.technologies')
    await expect(index.getByText('TypeScript')).toBeVisible()
    await expect(index.getByText('Docker')).toBeVisible()
    await expect(index.getByText('PyTorch')).toBeVisible()
    expect(await index.locator('li').count()).toBeGreaterThan(40)
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width)
  }
})
