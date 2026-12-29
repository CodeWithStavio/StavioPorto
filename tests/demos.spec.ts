import { expect, test } from '@playwright/test'
import { illustrated } from '../src/constants'

test('the five illustrated projects link directly to their respective demos and artwork', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/work')
  const colors = [0x7d9fff, 0xff862e, 0xffbe24, 0x526aff, 0x32e6b2]
  for (const [i, item] of Array.from(illustrated.entries())) {
    const card = page.locator('#' + item.slug)
    await card.locator('.archive-row').hover()
    await expect(card.locator('.quick-demo')).toHaveAttribute(
      'href',
      '/work/' + item.slug + '#interface',
    )
    await expect(page.locator('.backdrop canvas')).toHaveAttribute('data-focus', String(colors[i]))
    await card.locator('.project-link').click()
    await expect(page.locator('.illustrated-case img')).toHaveAttribute('src', item.image)
    await expect(page.locator('video')).toHaveCount(0)
    await page.goBack()
  }
})

test('AceLounge keeps kitchen orders separate and issues a receipt', async ({ page }) => {
  await page.goto('/work/acelounge#interface')
  const demo = page.locator('#interface')
  const button = (name: string) => demo.getByRole('button', { name })
  await button('Add Cappuccino').click()
  await expect(demo.getByText('€24.50')).toBeVisible()
  await button('Send to kitchen').click()
  await expect(demo.getByText('2 in kitchen')).toBeVisible()
  await button('09 Vacant').click()
  await expect(button('Send to kitchen')).toBeDisabled()
  await button('#08').click()
  await button('Mark served').click()
  await button('Take payment').click()
  await expect(demo.getByText('Paid in full')).toBeVisible()
  await expect(demo.getByText('€24.50')).toBeVisible()
  await button('New order').click()
  await expect(demo.getByText('1 in kitchen')).toBeVisible()
  await expect(button('Send to kitchen')).toBeDisabled()
})
test('Divvy validates contributions, allocates every cent and settles the trip', async ({
  page,
}) => {
  await page.goto('/work/divvy#interface')
  const demo = page.locator('#interface')
  await demo.getByLabel('Bill total').fill('48.01')
  await expect(demo.getByText('$0.01 still to allocate.')).toBeVisible()
  await expect(demo.getByRole('button', { name: 'Stay' })).toBeDisabled()
  await demo.getByLabel('Lea paid').fill('16.01')
  await expect(demo.getByText('$52.01')).toBeVisible()
  await expect(demo.getByText('$37.99 to settle')).toBeVisible()
  await demo.getByLabel('Settle Lea to Maya').click()
  await expect(demo.getByText('$2.00 to settle')).toBeVisible()
  await demo.getByLabel('Settle Omar to Maya').click()
  await expect(demo.getByText('All settled')).toBeVisible()
  await demo.getByLabel('Undo Lea to Maya').click()
  await expect(demo.getByText('$35.99 to settle')).toBeVisible()
  await demo.getByLabel('Reset demo').click()
  await expect(demo.getByText('$38.00 to settle')).toBeVisible()
})
test('Wave separates the recording verdict from the reported claim', async ({ page }) => {
  await page.goto('/work/wave#interface')
  const demo = page.locator('#interface')
  await expect(demo.getByText('Human voice')).toBeVisible()
  await demo.getByRole('button', { name: 'Voice-over' }).click()
  await expect(demo.getByText('Synthetic voice')).toBeVisible()
  await expect(demo.getByText('Misleading claim')).toBeVisible()
  await expect(demo.locator('[lang=ar]')).toHaveCount(0)
  await expect(demo.locator('mark')).toHaveText('Friday')
  await demo.getByRole('button', { name: 'Sunday' }).click()
  await expect(demo.locator('mark')).toHaveText('Sunday')
  await expect(demo.getByText('Supported claim')).toBeVisible()
  await expect(demo.getByText('Synthetic voice')).toBeVisible()
})
test('FUSE holds a payment and updates balances only on approval', async ({ page }) => {
  await page.goto('/work/fuse#interface')
  const demo = page.locator('#interface')
  await demo.getByText('Review $185.00').click()
  await demo.getByText('Decline', { exact: true }).click()
  await expect(demo.getByText('$1,000.00', { exact: true })).toBeVisible()
  await demo.getByText('Another payment').click()
  await demo.getByText('Review $185.00').click()
  await demo.getByText('Approve', { exact: true }).click()
  await expect(demo.getByText('$815.00', { exact: true })).toBeVisible()
  await expect(demo.getByText('$185 / $300')).toBeVisible()
  await demo.getByText('Another payment').click()
  await demo.getByText('Groceries').click()
  await demo.getByText('Pay $42.00').click()
  await expect(demo.getByText('$773.00', { exact: true })).toBeVisible()
  await demo.getByLabel('Reset demo').click()
  await expect(demo.getByText('$1,000.00', { exact: true })).toBeVisible()
})
test('GateCar blocks a scheduling conflict and locks a reserved slot through return', async ({
  page,
}) => {
  await page.goto('/work/gatecar#interface')
  const demo = page.locator('#interface')
  const slot = demo.getByLabel('Sedan at 08:00')
  await slot.click()
  await expect(demo.getByText('Booking conflict')).toBeVisible()
  await expect(demo.getByText('Reserve car')).toBeDisabled()
  await demo.getByText('2 hours').click()
  await demo.getByText('Reserve car').click()
  await expect(slot).toBeDisabled()
  await demo.getByText('Hand over keys').click()
  await demo.getByText('Return vehicle').click()
  await demo.getByText('New rental').click()
  await expect(slot).toBeEnabled()
})
test('small screens and desktop widths keep every new demo control within its panel', async ({
  page,
}) => {
  for (const { slug } of illustrated) {
    await page.goto('/work/' + slug + '#interface')
    for (const width of [320, 390, 760, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      const overflow = await page.locator('.simulation').evaluate((root) => {
        return [root, ...Array.from(root.querySelectorAll('h3,button,input,label,div'))]
          .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 3)
          .map((el) => el.className || el.nodeName)
      })
      expect(overflow, slug + ' at ' + width).toEqual([])
    }
  }
})

test('the research pages have no separate experiment sections or links', async ({ page }) => {
  for (const path of ['/work/fuse', '/work/wave', '/lab']) {
    await page.goto(path)
    await expect(page.locator('#experiment,.lab-tool,a[href$="#experiment"]')).toHaveCount(0)
    await expect(page.locator('input[type=range], [role=slider]')).toHaveCount(0)
    if (path !== '/lab') await expect(page.locator('#interface + #notes + .next')).toBeVisible()
  }
})
