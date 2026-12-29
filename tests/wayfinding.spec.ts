import { expect, test } from '@playwright/test'

test('a technology link stays aligned when case styles arrive late', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 })
  await page.goto('/about#technologies')
  await page.route('**/*.css', async (route) => {
    // Simulate an uncached stylesheet loading after the case HTML.
    await new Promise((resolve) => setTimeout(resolve, 250))
    await route.continue()
  })
  await page.getByRole('link', { name: 'React Native in Rings' }).press('Enter')
  await expect(page).toHaveURL('/work/rings#notes')
  await expect(page.locator('#notes .role-title')).toBeAttached()
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')).every(
      (link) => link.sheet,
    ),
  )
  await expect(page.locator('#notes .role-title')).toBeInViewport()
})

test('navigation and project actions stay readable at layout boundaries', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const nav = page.getByRole('navigation', { name: 'Main' })
  await expect(nav.getByRole('link')).toHaveText(['Home', 'About', 'Work', 'Contact'])
  await expect(page.getByRole('link', { name: 'About me' })).toHaveAttribute('href', '/about')
  const actions = page.locator('#rings .project-actions a')
  await expect(actions).toHaveCount(2)
  await expect(page.locator('.film-index,.screening')).toHaveCount(0)
  for (const width of [320, 390, 531, 580, 680, 681, 861, 1081, 1170, 1171, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const issues = await actions.evaluateAll((links) =>
      links
        .filter((link) => {
          const row = link.parentElement!
          return (
            row.scrollWidth > row.clientWidth + 1 ||
            link.clientWidth < link.scrollWidth - 1 ||
            link.getBoundingClientRect().height < 44 ||
            parseFloat(getComputedStyle(link).fontSize) < 12
          )
        })
        .map((link) => link.getAttribute('href')),
    )
    expect(issues, 'Rings at ' + width + 'px').toEqual([])
  }
})

test('the CRM preview opens its gallery and links directly to the demo', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/work/rings#gym-crm')
  await page.locator('.device-preview').click()
  await expect(page.locator('dialog .macbook')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('.case-nav a[href="#gym-crm-interface"]').click()
  await expect(page.locator('.architecture')).toBeInViewport()
})

test('Back from the direct CRM report returns to the combined Rings banner', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('link', { name: 'Explore Rings report' }).click()
  await expect(page.locator('.gym-stage')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Gym CRM', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.goBack()
  await expect(page).toHaveURL('/')
  await expect(page.locator('#rings .project-link')).toHaveAttribute('href', '/work/rings')
  await expect(page.locator('#rings .rings-dashboard')).toBeInViewport()
  await expect(page.locator('#rings .product-layer')).toBeInViewport()
})

test('About links projects to each role before expanding responsibilities', async ({ page }) => {
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/about')
    const timeline = page.locator('.timeline')
    await expect(timeline.getByRole('heading')).toHaveText([
      'Two Connect',
      'EE-Institution',
      'Brand in Mark Agency',
      'Freelance',
    ])
    await expect(timeline.locator('.role-progression .role-title')).toHaveText([
      'Tech Lead',
      'React Native developer',
    ])
    const roles = timeline.locator('.timeline-role')
    const assignments = [
      ['two-connect'],
      ['ee-institution'],
      ['rings', 'head2toes'],
      ['offerly'],
      ['acelounge'],
    ]
    for (let index = 0; index < assignments.length; index++) {
      const slugs = assignments[index]
      const links = roles.nth(index).getByRole('link')
      await expect(links).toHaveCount(slugs.length)
      for (let position = 0; position < slugs.length; position++) {
        const link = links.nth(position)
        await expect(link).toHaveAttribute('href', '/work/' + slugs[position])
        const thumbnail = link.locator('img')
        await thumbnail.scrollIntoViewIfNeeded()
        await expect(thumbnail).toBeVisible()
        await expect
          .poll(() => thumbnail.evaluate((img: HTMLImageElement) => img.naturalWidth))
          .toBeGreaterThan(0)
      }
    }
    await expect(timeline.locator('details[open]')).toHaveCount(0)
    expect(await timeline.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThan(2)
    await timeline.getByRole('link', { name: 'Rings', exact: true }).click()
    await expect(page).toHaveURL('/work/rings')
  }
})

test('About starts collapsed and each role opens its own projects', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/about')
  const rows = page.locator('.timeline details')
  await expect(page.locator('.timeline details[open]')).toHaveCount(0)
  await expect(rows.locator('summary .micro')).toHaveText([
    'Sep 2026 – Present',
    'Jun 2026 – 15 Jan 2027',
    'Jan 2026 – 1 Jan 2027',
    'Jun – Dec 2025',
    'Feb 2023 – Jun 2025',
  ])
  const projects = ['Two Connect', 'EE-Institution', 'Rings', 'Offerly', 'AceLounge']
  for (let index = 0; index < projects.length; index++) {
    const name = projects[index]
    const row = rows.nth(index)
    await row.locator('summary').click()
    await row.getByRole('button', { name: 'Preview this work' }).click()
    await expect(page.getByRole('dialog').getByRole('heading')).toHaveText(name)
    await page.keyboard.press('Escape')
    await row.locator('summary').click()
  }
  await expect(page.locator('.timeline details[open]')).toHaveCount(0)
})

test('contact keeps the submit button in view and puts secondary links after the form on phones', async ({
  page,
  browserName,
}) => {
  await page.goto('/contact')
  await page.evaluate(() => document.fonts.ready)
  const form = page.getByRole('form', { name: 'Contact form' })
  const submit = form.getByRole('button', { name: /Send message|Open email draft/ })
  const email = page.locator('.direct-email a')
  for (const width of [320, 390, 860, 861, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    await expect(submit).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    const field = (await form.boundingBox())!
    const address = (await email.boundingBox())!
    if (width <= 860) {
      const socials = (await page.getByRole('group', { name: 'Social profiles' }).boundingBox())!
      expect(socials.y).toBeGreaterThanOrEqual(field.y + field.height)
    } else {
      expect(field.x).toBeGreaterThan(address.x + address.width)
    }
  }
  // WebKit uses Option+Tab to include buttons in keyboard navigation on macOS.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  await email.focus()
  await page.keyboard.press(tab)
  await expect(page.getByRole('button', { name: 'Copy email' })).toBeFocused()
  await page.keyboard.press(tab)
  await expect(page.getByRole('link', { name: /WhatsApp/ })).toBeFocused()
  await page.keyboard.press(tab)
  await expect(form.getByLabel('Your name')).toBeFocused()
})

test('Copy draft includes the subject, message and reply address without opening mail', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.clip = text
        },
      },
    }),
  )
  await page.goto('/contact')
  const form = page.getByRole('form', { name: 'Contact form' })
  await form.getByLabel('Your name').fill('Nora')
  await form.getByLabel('Email address').fill('nora@example.com')
  await form.getByLabel('Message', { exact: true }).fill('Can we discuss the project?')
  await form.getByText('Copy draft').click()
  await expect(form.getByRole('status')).toHaveText('Draft copied')
  await expect(page.locator('body')).toHaveAttribute(
    'data-clip',
    'contact@stavio.dev\n\nPortfolio enquiry from Nora\n\nCan we discuss the project?\n\nNora\nnora@example.com',
  )
  await expect(page).toHaveURL('/contact')
})

test('footer follows the main page grid from phone through ultrawide', async ({ page }) => {
  for (const [path, edge] of [
    ['/', '.highlight:last-child .project-copy'],
    ['/about', '.cv-layout'],
    ['/work', '.catalogue'],
  ]) {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    const footer = page.getByRole('contentinfo')
    await expect(footer).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    for (const width of [320, 390, 560, 561, 900, 930, 931, 1440, 2000, 3440]) {
      await page.setViewportSize({ width, height: 844 })
      const frame = (await footer.locator('.footer-grid').boundingBox())!
      const header = (await page.locator('.site-head').boundingBox())!
      const content = (await page.locator(edge).boundingBox())!
      const socials = (await footer.locator('.contact-links').boundingBox())!
      const action = (await footer.getByRole('link', { name: 'Get in touch' }).boundingBox())!
      const top = (await footer.getByRole('link', { name: 'Back to top' }).boundingBox())!
      const signature = (await footer.locator('.fine').boundingBox())!
      expect(frame.x).toBeCloseTo(header.x)
      expect(frame.width).toBeCloseTo(header.width)
      expect(Math.abs(frame.x - content.x)).toBeLessThan(0.1)
      expect(Math.abs(socials.x + socials.width / 2 - width / 2)).toBeLessThan(1)
      expect(signature.x + signature.width).toBeLessThan(action.x)
      expect(top.x + top.width).toBeCloseTo(frame.x + frame.width)
      if (width <= 560) {
        expect(action.x + action.width).toBeCloseTo(frame.x + frame.width)
        expect(action.y + action.height).toBeLessThan(top.y)
      } else {
        expect(action.x + action.width).toBeLessThan(top.x)
      }
    }
  }
})

test('all three social profiles fit the contact page and footer', async ({ page }) => {
  for (const path of ['/contact', '/work']) {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    const group = page.getByRole('group', { name: 'Social profiles' })
    const links = group.getByRole('link')
    await expect(links).toHaveText(['LinkedIn', 'GitHub', 'Instagram'])
    for (const width of [320, 390, 700, 701, 780, 850, 851, 861, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      const clipped = await links.evaluateAll((nodes) =>
        nodes
          .filter(
            (a) =>
              a.scrollWidth > a.clientWidth + 1 ||
              a.clientHeight < 44 ||
              a.getBoundingClientRect().right > innerWidth,
          )
          .map((a) => a.textContent),
      )
      expect(clipped, path + ' at ' + width).toEqual([])
    }
  }
})

test('social links reveal the arrow on keyboard focus without moving in reduced motion', async ({
  page,
  browserName,
}) => {
  await page.goto('/contact')
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  const group = page.getByRole('group', { name: 'Social profiles' })
  const linkedin = group.getByRole('link', { name: 'LinkedIn' })
  await page.getByRole('button', { name: 'Copy draft' }).focus()
  await page.keyboard.press(tab)
  await expect(linkedin).toBeFocused()
  await expect(linkedin).toHaveCSS('transform', 'none')
  await expect(linkedin.locator('.arrow')).toHaveCSS('transform', 'none')
  await page.keyboard.press(tab)
  await expect(group.getByRole('link', { name: 'GitHub' })).toBeFocused()
  await expect(linkedin.locator('.arrow')).not.toHaveCSS('transform', 'none')
})

test('footer hover reveals and resets the arrow without shifting other links', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/work')
  await page.evaluate(() => document.fonts.ready)
  const group = page.getByRole('group', { name: 'Social profiles' })
  await group.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const link = group.getByRole('link', { name: 'LinkedIn' })
  const arrow = link.locator('.arrow')
  const next = group.getByRole('link', { name: 'GitHub' })
  const initial = await next.boundingBox()
  const label = link.locator('span')
  const restingLabel = await label.boundingBox()
  await expect(link).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(link).toHaveCSS('box-shadow', 'none')
  await link.hover()
  await expect(arrow).toHaveCSS('transform', 'none')
  await expect(link).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(arrow).toHaveCSS('opacity', '1')
  expect(await next.boundingBox()).toEqual(initial)
  expect(await label.boundingBox()).toEqual(restingLabel)
  await page.mouse.move(0, 0)
  await expect(arrow).not.toHaveCSS('transform', 'none')
})

test('WhatsApp opens the same direct chat from the footer and Contact', async ({ page }) => {
  for (const path of ['/', '/contact']) {
    await page.goto(path)
    const chat = page.getByRole('link', { name: 'WhatsApp +971505374230' })
    await expect(chat).toHaveCount(1)
    await expect(chat).toHaveText('+971 50 537 4230')
    await expect(chat).toHaveAttribute('href', 'https://wa.me/971505374230')
    await expect(chat).toHaveAttribute('target', '_blank')
  }
})

test('the pinned identity stays inside the header and Home returns to the hero', async ({ page }) => {
  await page.goto('/')
  const header = page.locator('.mast')
  const home = header.getByRole('link', { name: 'Home', exact: true })
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 390, 610, 611, 701, 1011, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    const portrait = header.locator(width <= 610 ? '.home-signature img' : '.cv img')
    await expect(portrait).toHaveCSS('opacity', '0')
    await page.getByRole('link', { name: 'View work', exact: true }).click()
    await expect(portrait).toHaveCSS('opacity', '1')
    await expect(portrait).toBeInViewport({ ratio: 1 })
    const overlaps = await header.evaluate((el) => {
      const links = Array.from(el.querySelectorAll('a')).map((a) => a.getBoundingClientRect())
      const portrait = el.querySelector('img')!
      if (getComputedStyle(portrait.parentElement!).display === 'none')
        links.push(el.querySelector('.cv img')!.getBoundingClientRect())
      return links.some((a, i) => links.slice(i + 1).some((b) =>
        a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top,
      ))
    })
    expect(overlaps, width + 'px').toBe(false)
    await home.click()
    await expect(page.locator('.home-label')).toHaveCSS('opacity', '1')
    await expect(portrait).toHaveCSS('opacity', '0')
    await expect(page).toHaveURL('/')
    await expect(page.locator('.intro-profile')).toBeInViewport()
  }
})
