import { expect, test } from '@playwright/test'

test('the gallery saves a shortlist without changing the main site', async ({ page }) => {
  await page.goto('/themes')
  const choices = page.locator('.ts-options article')
  await expect(choices).toHaveCount(25)
  await expect(page.locator('.mast')).toBeHidden()
  await page.getByRole('button', { name: 'Save Aperture' }).click()
  await page.getByRole('button', { name: 'Save Cobalt' }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Saved 2' }).click()
  await expect(choices).toHaveCount(2)
  await choices.first().getByRole('link').click()
  await expect(page.locator('.ts-portfolio')).toHaveAttribute('data-theme', '01')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.ts-portfolio')).toHaveAttribute('data-theme', '03')
  await page.keyboard.press('Escape')
  await expect(choices).toHaveCount(2)
  await page.getByRole('link', { name: 'Back to portfolio' }).click()
  await expect(page.locator('.mast')).toBeVisible()
  await expect(page.locator('.opening')).toBeVisible()
  await expect(page.locator('.ts-dock')).toHaveCount(0)
})

test('direct links and repeat clicks keep the right section when comparing themes', async ({
  page,
}) => {
  await page.goto('/themes#25')
  const nav = page.getByRole('navigation', { name: 'Portfolio' })
  await expect(nav.getByRole('link')).toHaveText(['Home', 'About', 'Work', 'Contact'])
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.getByRole('link', { name: 'Back to top' }).click()
  await expect(nav).toBeInViewport()
  await nav.getByText('About').click()
  await expect(page.locator('#ts-about h2')).toBeInViewport()
  await expect(page.locator('details[open]')).toHaveCount(0)
  await page.locator('summary').first().click()
  await expect(page.locator('details[open]')).toHaveCount(1)
  await page.getByRole('link', { name: 'Next theme' }).click()
  await expect(page).toHaveURL(/#01\/about$/)
  await expect(page.locator('details[open]')).toHaveCount(0)
  await expect(page.locator('#ts-about h2')).toBeInViewport()
  await page.goBack()
  await expect(page.locator('.ts-portfolio')).toHaveAttribute('data-theme', '25')
  await expect(page.locator('#ts-about h2')).toBeInViewport()
})

test('all 25 portfolios fit small phones and load their fallback artwork without WebGL', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/themes#01')
  for (let n = 1; n <= 25; n++) {
    const id = String(n).padStart(2, '0')
    await expect(page.locator('.ts-portfolio')).toHaveAttribute('data-theme', id)
    const dimensions = await page.evaluate(async () => {
      await document.fonts.ready
      const background = getComputedStyle(document.querySelector('.ts-object')!).backgroundImage
      const image = new Image()
      image.src = background.slice(5, -2)
      await image.decode()
      return [document.documentElement.scrollWidth, image.naturalWidth]
    })
    expect(dimensions[0], id).toBe(320)
    expect(dimensions[1]).toBeGreaterThan(0)
    await expect(page.locator('.ts-drag')).toBeHidden()
    await expect(page.locator('.ts-projects button, .ts-focus>div button')).toHaveCount(10)
    await page.getByRole('link', { name: 'Next theme' }).click()
  }
  await expect(page.locator('.ts-portfolio')).toHaveAttribute('data-theme', '01')
})

test('all five project browsers open project artwork and a case study', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/themes#01/work')
  for (let n = 1; n <= 5; n++) {
    await expect(page.locator('.ts-portfolio')).toHaveAttribute('data-theme', '0' + n)
    await expect(page.locator('#ts-work h2')).toBeInViewport()
    if (n === 5) await page.locator('.ts-focus>div button').nth(3).click()
    await page.locator('.ts-projects button, .ts-feature').first().click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    const link = dialog.getByRole('link', { name: 'Full project' })
    const previous = await link.getAttribute('href')
    expect(previous).toMatch(/^\/work\//)
    await expect(dialog.locator('.ts-art')).toBeVisible()
    await dialog.getByText('Next project').click()
    await expect(link).not.toHaveAttribute('href', previous!)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await page.getByRole('link', { name: 'Next theme' }).click()
  }
})

test('the comparison dock stays on screen with page motion enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/themes#01')
  const dock = page.getByRole('navigation', { name: 'Themes' })
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 })
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(dock).toBeInViewport({ ratio: 1 })
    await page.evaluate(() => window.scrollTo(0, innerHeight * 1.5))
    await expect(dock).toBeInViewport({ ratio: 1 })
  }
})
