import { expect, test } from '@playwright/test'

test('closing the viewer returns to the screen selected inside it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/work/rings#gym-crm')
  await page.getByRole('button', { name: 'Carousel', exact: true }).click()
  const shelf = page.locator('.shelf')
  await shelf.getByRole('button', { name: 'Next screen' }).click()
  await shelf.getByRole('button', { name: 'Revenue mix' }).click()
  const viewer = page.getByRole('dialog')
  await viewer.getByRole('button', { name: 'Next screen' }).click()
  await expect(viewer.getByLabel('Jump to screen')).toHaveValue('2')
  await viewer.getByRole('button', { name: 'Close viewer' }).click()
  await expect(shelf.getByRole('button', { name: 'Weekly profit and loss' })).toBeVisible()
  const thumbnail = shelf.getByRole('button', { name: 'Show screen 3' })
  await expect(thumbnail).toHaveAttribute('aria-pressed', 'true')
  await expect(thumbnail).toBeFocused()

  await page.getByRole('button', { name: 'Grid', exact: true }).click()
  await page.getByRole('button', { name: 'Weekly profit and loss' }).click()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Classes & services', exact: true })).toBeFocused()
  const collapse = page.getByRole('button', { name: 'Show fewer screens' })
  await expect(collapse).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.thumbs > button')).toHaveCount(11)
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

for (const [slug, lead, firstScene] of [
  ['head2toes', 'Storefront', 'Discounts'],
  ['offerly', 'Offer map', 'Bank deals'],
]) {
  test(
    slug + ' leads with a readable mobile screen and preserves film and zoom detail',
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

      await page.locator('.film-open').click()
      const viewer = page.getByRole('dialog')
      await expect(viewer.locator('select option:checked')).toHaveText(firstScene)
      await page.keyboard.press('Escape')
      await expect(page.locator('.film-open')).toBeFocused()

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
