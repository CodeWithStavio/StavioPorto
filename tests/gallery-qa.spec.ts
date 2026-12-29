import { expect, test } from '@playwright/test'

test('closing the viewer returns to the screen selected inside it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/work/rings#gym-crm')
  await page.getByRole('button', { name: 'Carousel', exact: true }).click()
  const shelf = page.locator('.shelf')
  await shelf.getByRole('button', { name: 'Next screen' }).click()
  await shelf.getByRole('button', { name: 'Booking register' }).click()
  const viewer = page.getByRole('dialog')
  await viewer.getByRole('button', { name: 'Next screen' }).click()
  await expect(viewer.getByLabel('Jump to screen')).toHaveValue('2')
  await viewer.getByRole('button', { name: 'Close viewer' }).click()
  await expect(shelf.getByRole('button', { name: 'Branch performance' })).toBeVisible()
  const thumbnail = shelf.getByRole('button', { name: 'Show screen 3' })
  await expect(thumbnail).toHaveAttribute('aria-pressed', 'true')
  await expect(thumbnail).toBeFocused()

  await page.getByRole('button', { name: 'Grid', exact: true }).click()
  await page.getByRole('button', { name: 'Branch performance' }).click()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Classes & services', exact: true })).toBeFocused()
  const collapse = page.getByRole('button', { name: 'Show fewer screens' })
  await expect(collapse).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.thumbs > button')).toHaveCount(9)
  await collapse.click()
  await expect(page.locator('.thumbs > button')).toHaveCount(3)
})

test('the mobile viewer holds its controls in place and zooms into the EE request queue', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/work/ee-institution')
  await page.getByRole('button', { name: 'Staff requests', exact: true }).click()
  const viewer = page.getByRole('dialog')
  const close = viewer.getByRole('button', { name: 'Close viewer' })
  const before = (await close.boundingBox())!
  await viewer.getByRole('button', { name: 'Zoom image' }).click()
  const stage = viewer.locator('.stage.zoom')
  await expect
    .poll(() =>
      stage.evaluate((box) => {
        const image = box.querySelector<HTMLImageElement>('img')!
        return (box.scrollLeft + box.clientWidth / 2) / image.offsetWidth
      }),
    )
    .toBeCloseTo(0.3, 2)
  const after = (await close.boundingBox())!
  expect(after.y).toBeCloseTo(before.y, 0)
  expect(after.x).toBeCloseTo(before.x, 0)
})

for (const [slug, lead] of [
  ['head2toes', 'Storefront'],
  ['offerly', 'Offer map'],
]) {
  test(
    slug + ' leads with a readable mobile screen and preserves preview and zoom detail',
    async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto('/work/' + slug)
      const grid = page.locator('.thumbs')
      const first = grid.getByRole('button').first()
      await expect(first).toHaveAccessibleName(lead)
      const bounds = (await grid.boundingBox())!
      const leadImage = (await first.locator('img').boundingBox())!
      const next = (await grid.getByRole('button').nth(1).boundingBox())!
      expect(leadImage.width).toBeGreaterThan(180)
      expect(next.x).toBeLessThan(bounds.x + bounds.width)
      expect(next.x + next.width).toBeGreaterThan(bounds.x + bounds.width)

      await page.locator('.device-preview').click()
      const viewer = page.getByRole('dialog')
      await expect(viewer.locator('select option:checked')).toHaveText(lead)
      await page.keyboard.press('Escape')
      await expect(page.locator('.device-preview')).toBeFocused()

      await page.setViewportSize({ width: 1440, height: 900 })
      await first.click()
      await viewer.getByRole('button', { name: 'Zoom image' }).click()
      const frame = viewer.locator('.stage.zoom img')
      const { rendered, native } = await frame.evaluate(async (node: HTMLImageElement) => {
        await node.decode()
        return { rendered: node.getBoundingClientRect().width, native: node.naturalWidth }
      })
      expect(rendered).toBeLessThanOrEqual(native)
      expect(rendered).toBeGreaterThan(600)
    },
  )
}

test('gallery keyboard selection moves focus and zoom accepts real wheel input', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/work/ee-institution')
  await page.getByRole('button', { name: 'Staff requests', exact: true }).click()
  const viewer = page.getByRole('dialog')
  const current = viewer.locator('.screen-strip [aria-pressed=true]')
  await current.focus()
  await page.keyboard.press('ArrowRight')
  await expect(current).toBeFocused()
  await expect(current).toHaveAttribute('aria-label', 'Show Class schedule')
  await viewer.getByLabel('Zoom image').click()
  const zoom = viewer.locator('.stage.zoom')
  await expect(zoom).toBeFocused()
  await expect.poll(() => zoom.evaluate((e) => e.scrollLeft)).toBeGreaterThan(100)
  await zoom.hover()
  const x = await zoom.evaluate((e) => e.scrollLeft)
  await page.mouse.wheel(-100, 0)
  await expect.poll(() => zoom.evaluate((e) => e.scrollLeft)).toBeLessThan(x)
})

test('Head2Toes presents the six Google Play posters in order and opens the one selected', async ({
  page,
}) => {
  await page.goto('/work/head2toes')
  const ids = ['storefront', 'deals', 'checkout', 'brands', 'delivery', 'favorites']
  const base = '/assets/head2toes/'
  const posters = page.locator('.listing-art button')
  await expect(posters).toHaveCount(3)
  await expect(page.locator('.thumbs img')).toHaveCount(ids.length)
  for (let i = 0; i < ids.length; i++) {
    const file = 'play-' + ids[i] + '.webp'
    await expect(page.locator('.thumbs img').nth(i)).toHaveAttribute(
      'src',
      base + 'thumbnails/' + file,
    )
    if (i >= 3) continue
    const button = posters.nth(i)
    await button.click()
    await expect(page.locator('dialog .frame')).toHaveJSProperty(
      'src',
      new URL(base + 'screens/' + file, page.url()).href,
    )
    await page.keyboard.press('Escape')
    await expect(button).toBeFocused()
  }
})
