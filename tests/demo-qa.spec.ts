import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

test('the mobile Rings picker brings the changed phone layer below the header', async ({ page }) => {
  await page.goto('/work/rings#interface')
  const stage = page.locator('.device-stage')
  const picker = stage.getByRole('combobox', { name: 'Booking layer' })
  await expect(picker.locator('option')).toHaveCount(7)
  await picker.evaluate((select) => select.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await picker.selectOption({ label: '4 / 7 · Data' })
  await expect(stage.locator('.device')).toHaveAttribute('data-index', '3')
  await expect(page.locator('#layer-3')).toBeInViewport()
  const phone = (await stage.boundingBox())!
  const header = (await page.getByRole('banner').boundingBox())!
  expect(phone.y).toBeGreaterThanOrEqual(header.y + header.height)
})

test('GateCar explains the conflict next to the selected fleet row and offers a free time', async ({ page }) => {
  await page.goto('/work/gatecar#interface')
  await page.getByRole('button', { name: 'Sedan at 08:00' }).click()
  const row = page.locator('.fleet-line').filter({ hasText: 'Sedan' })
  await expect(row.getByText('Already booked from 10:00.')).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('button', { name: 'Reserve car' })).toBeDisabled()
  await row.getByRole('button', { name: 'Use 14:00 instead' }).click()
  await expect(page.getByRole('button', { name: 'Sedan at 14:00' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Reserve car' })).toBeEnabled()
})

test('AceLounge shows the ticket heading and next action together after sending to the kitchen', async ({ page }) => {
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
  await page.getByRole('group', { name: 'Transcript' }).getByRole('button', { name: 'عربي' }).click()
  await page.getByRole('button', { name: 'Voice-over' }).click()
  await page.getByRole('button', { name: 'Sunday' }).click()
  const verdict = page.locator('.wave-verdict')
  await expect(verdict).toBeInViewport({ ratio: 1 })
  await expect(verdict).toContainText('Voice Synthetic')
  await expect(verdict).toContainText('Claim Supported')
})

test('Divvy keeps the reconciled ledger in view while a bill is out of balance', async ({ page }) => {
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
