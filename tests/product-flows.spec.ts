import { test, expect } from '@playwright/test'

for (const width of [360, 1440]) {
  test.describe('Product workflows at ' + width, () => {
    test.use({ viewport: { width, height: 844 } })

    test('Rings pairs the receipt with the member’s actual choice', async ({ page }) => {
      await page.goto('/work/rings#interface')
      const demo = page.locator('#interface')
      await demo.getByRole('button', { name: /Add protein shake/ }).click()
      await expect(demo.locator('.booking-cost strong')).toHaveText('5.18 credits')
      await expect(demo.locator('.pass-stub')).toContainText('Shake')
      await demo.getByRole('button', { name: 'Confirm booking' }).click()
      await expect(demo.locator('.booking-wallet')).toContainText('0.82 credits')
      await expect(demo.locator('.member-pass')).toHaveAttribute('data-issued', 'true')
      await expect(demo.locator('.member-pass')).toBeInViewport({ ratio: 0.95 })
      await demo.getByRole('button', { name: /Cancel and refund/ }).click()
      await expect(demo.locator('.booking-wallet')).toContainText('6.00 credits')
      await demo.getByRole('button', { name: /Remove protein shake/ }).click()
      await expect(demo.locator('.booking-cost strong')).toHaveText('3.45 credits')
      await expect(demo.locator('.pass-stub')).toContainText('Class only')
    })

    test('the gym can compare peak times with the total', async ({ page }) => {
      await page.goto('/work/rings#gym-crm-interface')
      const demo = page.locator('#interface')
      const total = demo.locator('.rg-plan-total')
      await expect(total).toContainText('48 / 56')
      await demo.getByRole('button', { name: 'Studio C, 16 places' }).click()
      await expect(total).toContainText('54 / 56')
      await demo.getByRole('button', { name: 'Next waitlist' }).click()
      await expect(
        demo.getByRole('button', { name: 'Thursday, 7 AM, 10 bookings' }),
      ).toHaveAttribute('aria-pressed', 'true')
      await demo.getByRole('button', { name: 'Studio B, 12 places' }).click()
      await expect(total).toContainText('56 / 56')
      const result = demo.locator('.demand-result')
      await expect(result).toContainText('16 / 56')
      for (const [hour, count] of [
        ['6 AM', '14'],
        ['7 AM', '24'],
        ['10 AM', '18'],
      ]) {
        await demo.getByRole('button', { name: hour, exact: true }).click()
        await expect(result).toContainText(count + ' / 56')
      }
    })

    test('EE recalculates the balance and allows undo and schedule changes', async ({ page }) => {
      await page.goto('/work/ee-institution#interface')
      const demo = page.locator('#interface')
      const balance = demo.locator('.lesson-hours')
      await expect(balance).toContainText('27 hours left')
      await demo.getByRole('button', { name: 'Mark attended' }).click()
      await expect(balance).toContainText('25.5 hours left')
      await demo.getByRole('button', { name: 'Undo attendance' }).click()
      await expect(balance).toContainText('27 hours left')
      await demo.getByRole('button', { name: 'Reschedule a class' }).click()
      await demo.getByRole('button', { name: 'Find nearest opening' }).click()
      await demo.getByRole('button', { name: 'Confirm move' }).click()
      await expect(demo.getByRole('status')).toContainText('Schedule updated')
      if (width === 360) {
        await demo.getByRole('button', { name: 'Mon 28' }).click()
        await expect(demo.locator('.ee-origin')).toContainText('Mon 28')
        await demo.getByRole('button', { name: 'Undo move' }).click()
        await expect(demo.locator('.ee-origin')).toContainText('Sun 27 Dec · 14:00')
      }
    })

    test('Two blocks retries until the missing item is linked', async ({ page }) => {
      await page.goto('/work/two-connect#interface')
      const demo = page.locator('#interface')
      const check = demo.getByRole('button', { name: 'Check mapping' })
      await expect(check).toBeInViewport()
      await check.click()
      await expect(demo.getByRole('status')).toContainText('blocked')
      await expect(demo.locator('.two-options')).toBeInViewport({ ratio: 1 })
      await demo.getByRole('button', { name: /· 142 cm · Sand/ }).click()
      await expect(demo.getByRole('status')).toContainText('Wrong size')
      await expect(demo.getByRole('button', { name: 'Retry invoice' })).toHaveCount(0)
      await demo.getByRole('button', { name: /· 42 cm · Sand/ }).click()
      await demo.getByRole('button', { name: 'Retry invoice' }).click()
      await expect(demo.getByRole('status')).toContainText('Invoice synced')
      await demo.getByRole('button', { name: 'Replay investigation' }).click()
      await expect(check).toBeVisible()
    })
  })
}
