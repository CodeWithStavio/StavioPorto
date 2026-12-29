import { expect, test } from '@playwright/test'

test('navigation keeps its four links stationary while the header docks', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const header = page.getByRole('banner')
  const links = header.getByRole('link')
  await expect(header.getByRole('navigation').getByRole('link')).toHaveText([
    'Home', 'About', 'Work', 'Contact',
  ])
  const measure = () =>
    links.evaluateAll((items) =>
      items.map((item) => {
        const { x, y, width, height } = item.getBoundingClientRect()
        return { x, y, width, height }
      }),
    )

  for (const width of [320, 390, 610, 700, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(header).not.toHaveAttribute('data-scrolled')
    const initial = await measure()
    expect(initial).toHaveLength(6)
    await page.evaluate(() => window.scrollTo(0, innerHeight + 120))
    await expect(header).toHaveAttribute('data-pinned')
    if (width === 1440) {
      await expect.poll(async () => (await measure())[0].x).toBeGreaterThan(initial[0].x + 100)
    }
    const docked = await measure()
    expect(docked.slice(1, 5)).toEqual(initial.slice(1, 5))
    for (const row of [initial, docked]) {
      row.forEach((rect, i) => {
        expect(rect.width).toBeGreaterThanOrEqual(44)
        expect(rect.height).toBeGreaterThanOrEqual(44)
        expect(rect.y).toBeCloseTo(row[0].y)
        expect(rect.x).toBeGreaterThanOrEqual(i ? row[i - 1].x + row[i - 1].width : 0)
        expect(rect.x + rect.width).toBeLessThanOrEqual(width)
      })
    }
  }
})

for (const width of [390, 1440]) {
  test('Back restores the selected homepage project at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    await page.goto('/')
    for (const [slug, selector, path] of [
      ['rings', '.project-link', '/work/rings'],
      ['two-connect', '.quick-demo', '/work/two-connect#interface'],
      ['offerly', '.project-link', '/work/offerly'],
    ]) {
      const target = page.locator('#' + slug)
      await target.locator(selector).click()
      await expect(page).toHaveURL(path)
      await expect(page.locator('.mast a[aria-current]')).toHaveText('Work')
      await page.goBack()
      await expect(page).toHaveURL('/')
      await expect(page.locator('.mast a[aria-current]')).toHaveText('Home')
      await expect(target.locator(selector)).toBeInViewport()
    }
  })
}
test('scrolling the full homepage never mounts a second project viewer or starts a film', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 1400 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  for (const scene of await page.locator('.highlight').all()) {
    await scene.scrollIntoViewIfNeeded()
    await expect(scene.locator('.quick-demo')).toHaveCount(1)
    await expect(page.locator('video,.preview-launch,.film-index')).toHaveCount(0)
  }
})
test('all ten previews keep primary actions reachable on a short phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/work')
  await page.locator('.preview-launch').click()
  const dialog = page.locator('.browser-dialog')
  for (let i = 0; i < 10; i++) {
    await expect(dialog.locator('.browser-case')).toBeInViewport({ ratio: 1 })
    await expect(dialog.locator('.browser-demo')).toBeInViewport({ ratio: 1 })
    await dialog.getByRole('button', { name: 'Next project', exact: true }).click()
  }
})

test('keyboard focus returns to the MacBook preview on close', async ({ page }) => {
  await page.goto('/work/two-connect')
  const trigger = page.locator('.device-preview')
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('dialog .macbook')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})
