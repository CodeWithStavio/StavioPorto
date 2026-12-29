import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

test('the mobile pass updates when a class changes and keeps the total near confirmation', async ({
  page,
}) => {
  await page.goto('/work/rings#interface')
  const demo = page.locator('#interface')
  await demo.getByRole('button', { name: /Evening Spin/ }).tap()
  await expect(demo.locator('.member-pass')).toContainText('Jeddah')
  await expect(demo.locator('.booking-cost strong')).toHaveText('4.60 credits')
  await demo.getByRole('button', { name: /Add protein shake/ }).tap()
  const confirm = demo.getByRole('button', { name: 'Confirm booking' })
  await expect(confirm).toBeDisabled()
  await expect(demo.locator('.booking-cost')).toContainText('Short by 0.33 credits')
  await confirm.scrollIntoViewIfNeeded()
  await expect(demo.locator('.booking-cost')).toBeInViewport({ ratio: 1 })
  await demo.getByRole('button', { name: /Remove protein shake/ }).tap()
  await expect(confirm).toBeEnabled()
})

test('GateCar explains the conflict next to the selected fleet row and offers a free time', async ({
  page,
}) => {
  await page.goto('/work/gatecar#interface')
  await page.getByRole('button', { name: 'Sedan at 08:00' }).click()
  const row = page.locator('.fleet-line').filter({ hasText: 'Sedan' })
  await expect(row.getByText('Already booked from 10:00.')).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('button', { name: 'Reserve car' })).toBeDisabled()
  await row.getByRole('button', { name: 'Use 14:00 instead' }).click()
  await expect(page.getByRole('button', { name: 'Sedan at 14:00' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.getByRole('button', { name: 'Reserve car' })).toBeEnabled()
})

test('AceLounge shows the ticket heading and next action together after sending to the kitchen', async ({
  page,
}) => {
  await page.goto('/work/acelounge#interface')
  await page.getByRole('button', { name: 'Send to kitchen' }).click()
  const heading = page.getByRole('heading', { name: 'Table 08' })
  await expect(heading).toBeInViewport({ ratio: 1 })
  const ticket = (await heading.boundingBox())!
  const header = (await page.getByRole('banner').boundingBox())!
  expect(ticket.y).toBeGreaterThanOrEqual(header.y + header.height)
  await expect(page.getByRole('button', { name: 'Mark served' })).toBeInViewport({ ratio: 1 })
})

test('Wave keeps independent verdicts visible by the mobile controls', async ({ page }) => {
  await page.goto('/work/wave#interface')
  await page.getByRole('button', { name: 'Voice-over' }).click()
  await page.getByRole('button', { name: 'Sunday' }).click()
  const verdict = page.locator('.wave-verdict')
  await expect(verdict).toBeInViewport({ ratio: 1 })
  await expect(verdict).toContainText('Voice Synthetic')
  await expect(verdict).toContainText('Claim Supported')
})

test('Divvy keeps the reconciled ledger in view while a bill is out of balance', async ({
  page,
}) => {
  await page.goto('/work/divvy#interface')
  const ledger = page.locator('.split-ledger')
  await page.getByLabel('Bill total').fill('48.01')
  await expect(page.getByText('$0.01 still to allocate.')).toBeVisible()
  await expect(ledger).toContainText('Settlement paused')
  await expect(ledger).toContainText('$38.00 to settle')
  await expect(ledger.getByRole('button', { name: 'Settle Lea to Maya' })).toBeDisabled()
  await page.getByLabel('Lea paid').fill('16.01')
  await expect(ledger).toContainText('$37.99 to settle')
  await expect(ledger.getByRole('button', { name: 'Settle Lea to Maya' })).toBeEnabled()
})

test('Offerly keeps the selected merchant when the alternative has no discount', async ({
  page,
}) => {
  await page.goto('/work/offerly#interface')
  const demo = page.locator('#interface')
  await demo.getByRole('button', { name: 'Daily Grind on map' }).click()
  await demo
    .getByRole('button', { name: /Graphite/ })
    .first()
    .click()
  await expect(demo.locator('.offer-price')).toContainText('Daily Grind · No offer')
  await expect(demo.locator('.offer-price')).toContainText('£8.00')
  await expect(demo.getByRole('slider', { name: 'Search radius' })).toBeVisible()
  await demo.getByText(/Save £1.20 more/).click()
  await expect(demo.locator('.offer-price')).toContainText('£6.80')
})

test('GateCar keeps a six-hour request and explains the return limit', async ({ page }) => {
  await page.goto('/work/gatecar#interface')
  await page.getByText('6 hours').click()
  await page.getByLabel('Sedan at 18:00').click()
  await expect(page.getByText('Return by 20:00')).toBeVisible()
  await expect(page.getByText('6 hours')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Reserve car')).toBeDisabled()
  await page.getByText('Use 14:00 instead').click()
  await expect(page.getByText('Reserve car')).toBeEnabled()
})

test('FUSE focus follows the decision and the balance stays near the receipt', async ({ page }) => {
  await page.goto('/work/fuse#interface')
  await page.getByText('Review $185.00').press('Enter')
  await expect(page.locator('.payment-view h3')).toBeFocused()
  await page.getByText('Approve', { exact: true }).press('Enter')
  await expect(page.locator('.payment-view h3')).toBeFocused()
  await expect(page.locator('.compact-balance')).toBeInViewport()
  await expect(page.locator('.compact-balance')).toContainText('$815.00')
})

test('returning to the top keeps the gym report selected, even after reload', async ({ page }) => {
  await page.goto('/work/rings#gym-crm-interface')
  await page.getByRole('link', { name: 'Back to top' }).click()
  await expect(page.locator('h1')).toBeInViewport()
  await page.reload()
  await expect(page.locator('.gym-stage')).toBeVisible()
})
