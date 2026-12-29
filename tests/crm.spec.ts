import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

for (const width of [320, 1280]) {
  test('Rings reconciles weekly sales and daily expenses at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/work/rings#gym-crm-interface')
    await page.getByRole('button', { name: 'Profit and loss' }).click()
    const report = page.locator('.gym-stage')
    const value = report.locator('output')
    await expect(value).toHaveText('SAR 7,028.17')
    await expect(report).toContainText('92.4%')
    await report.getByRole('button', { name: 'Revenue', exact: true }).click()
    await expect(value).toHaveText('SAR 7,607.17')
    await report.getByRole('button', { name: 'Expenses', exact: true }).click()
    await expect(value).toHaveText('SAR 579.00')
    await report.getByRole('button', { name: /Fri 18 Dec/ }).click()
    await expect(value).toHaveText('SAR 224.00')
    await expect(report.locator('.pnl-totals')).toContainText('1,236.00')
    await expect(report).toContainText('Marketing')
    await expect(report).not.toContainText('Utilities')
    const pending = page.waitForEvent('download')
    await report.getByRole('link', { name: /Export/ }).click()
    const file = await pending
    const text = await readFile(await file.path(), 'utf8')
    expect(text.split('\r\n')).toHaveLength(2)
    expect(text).toContain('2026-12-18,1220.00,240.00,1460.00,Marketing,224.00,1236.00')
    await report.getByRole('button', { name: /Thu 24 Dec/ }).click()
    await expect(report.locator('.pnl-totals')).toContainText('—')
    await report.getByRole('button', { name: 'Show full week' }).click()
    await expect(value).toHaveText('SAR 579.00')
    await page.getByLabel('Reset demo').click()
    await page.getByRole('button', { name: 'Profit and loss' }).click()
    await expect(value).toHaveText('SAR 7,028.17')
  })

  test(
    'EE blocks overlapping lessons, frees the old time and supports undo at ' + width + 'px',
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = () => null
      })
      await page.goto('/work/ee-institution#interface')
      await page.getByRole('button', { name: 'Reschedule a class' }).click()
      const desk = page.locator('.school-stage:visible')
      const chooseDay = async (name: string) => {
        if (width < 700) await desk.getByRole('button', { name, exact: true }).click()
      }
      const confirm = desk.getByRole('button', { name: 'Confirm move' })
      await expect(desk.locator('.ee-origin')).toContainText('Sun 27 Dec · 14:00')
      await chooseDay('Tue 29')
      await desk.getByRole('button', { name: /Tue 29 Dec · 16:00/ }).click()
      await expect(desk.getByRole('status')).toContainText('Michael is teaching Business English')
      await expect(confirm).toBeDisabled()
      await desk.getByRole('button', { name: /Tue 29 Dec · 14:00/ }).click()
      await confirm.click()
      await expect(desk.locator('.ee-origin')).toContainText('Tue 29 Dec · 14:00')
      await expect(desk.getByRole('status')).toContainText('Schedule updated')
      await chooseDay('Sun 27')
      await expect(
        desk.getByRole('button', { name: 'Sun 27 Dec · 14:00, Available' }),
      ).toBeVisible()
      await desk.getByRole('button', { name: 'Undo move' }).click()
      await expect(desk.locator('.ee-origin')).toContainText('Sun 27 Dec · 14:00')
      await desk.getByRole('combobox').selectOption('1')
      await desk.getByRole('button', { name: 'Reschedule a class' }).click()
      await expect(desk.locator('.ee-origin')).toContainText('Tue 29 Dec · 18:00')
      await desk.getByRole('button', { name: /Tue 29 Dec · 14:00/ }).click()
      await confirm.click()
      await expect(desk.locator('.ee-origin')).toContainText('Tue 29 Dec · 14:00')
      await page.getByLabel('Reset demo').click()
      await page.getByRole('button', { name: 'Reschedule a class' }).click()
      await expect(desk.locator('.ee-origin')).toContainText('Sun 27 Dec · 14:00')
    },
  )
}

test('dragging the report across dates updates the statement and keeps the selected day', async ({
  page,
}) => {
  await page.goto('/work/rings#gym-crm-interface')
  await page.getByRole('button', { name: 'Profit and loss' }).click()
  const plot = page.locator('.pnl-days')
  await plot.scrollIntoViewIfNeeded()
  const b = (await plot.boundingBox())!
  const y = b.y + b.height / 2
  await page.mouse.move(b.x + b.width / 14, y)
  await page.mouse.down()
  await page.mouse.move(b.x + b.width / 2, y, { steps: 10 })
  await page.mouse.up()
  await expect(page.locator('.gym-stage output')).toHaveText('SAR 2,000.00')
  await expect(page.getByRole('button', { name: /Mon 21 Dec/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByRole('button', { name: /Mon 21 Dec/ }).press('Enter')
  await expect(page.locator('.gym-stage output')).toHaveText('SAR 7,028.17')
})
