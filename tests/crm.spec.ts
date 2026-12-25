import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

for (const width of [320, 1280]) {
  test('Rings reconciles weekly sales and daily expenses at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/work/rings#gym-crm-interface')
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
      const desk = page.locator('.school-stage')
      const chooseDay = async (name: string) => {
        if (width < 700) await desk.getByRole('button', { name, exact: true }).click()
      }
      const confirm = desk.getByRole('button', { name: 'Confirm move' })
      await expect(desk.locator('.ee-origin')).toContainText('Thu 24 Dec · 16:00')
      await chooseDay('Wed 23')
      await desk.getByRole('button', { name: /Wed 23 Dec · 16:00/ }).click()
      await expect(desk.getByRole('status')).toContainText('Leo is teaching Business English')
      await expect(confirm).toBeDisabled()
      await desk.getByRole('button', { name: /Wed 23 Dec · 14:30/ }).click()
      await confirm.click()
      await expect(desk.locator('.ee-origin')).toContainText('Wed 23 Dec · 14:30')
      await expect(desk.getByRole('status')).toContainText('Schedule updated')
      await chooseDay('Thu 24')
      await expect(
        desk.getByRole('button', { name: 'Thu 24 Dec · 16:00, Available' }),
      ).toBeVisible()
      await desk.getByRole('button', { name: 'Undo move' }).click()
      await expect(desk.locator('.ee-origin')).toContainText('Thu 24 Dec · 16:00')
      await desk.getByRole('combobox').selectOption('1')
      await expect(desk.locator('.ee-origin')).toContainText('Mon 21 Dec · 14:30')
      await desk.getByRole('button', { name: /Mon 21 Dec · 13:00/ }).click()
      await confirm.click()
      await expect(desk.locator('.ee-origin')).toContainText('Mon 21 Dec · 13:00')
      await page.getByLabel('Reset demo').click()
      await expect(desk.locator('.ee-origin')).toContainText('Thu 24 Dec · 16:00')
    },
  )
}

test('landscape touch devices wait for an explicit play on each project and edition', async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 932, height: 430 },
    hasTouch: true,
    reducedMotion: 'no-preference',
  })
  try {
    await page.addInitScript(() => {
      document.addEventListener(
        'play',
        () => {
          document.body.dataset.played = 'yes'
        },
        true,
      )
    })
    await page.goto('/work/rings')
    const film = page.locator('.film')
    for (const tab of ['Member app', 'Gym CRM']) {
      await page.getByRole('button', { name: tab, exact: true }).tap()
      await film.scrollIntoViewIfNeeded()
      await expect(film.locator('source').first()).toBeAttached()
      await expect(film.getByRole('button', { name: 'Play Rings preview' })).toBeVisible()
      await expect(film.locator('video')).toHaveJSProperty('paused', true)
      await expect(page.locator('body')).not.toHaveAttribute('data-played', 'yes')
    }
    await film.getByRole('button', { name: 'Play Rings preview' }).tap()
    await expect(film.locator('video')).toHaveJSProperty('paused', false)
    await expect(film.locator('video')).toHaveJSProperty('playsInline', true)
    await expect(page.locator(':fullscreen')).toHaveCount(0)
  } finally {
    await page.close()
  }
})

test('dragging the report across dates updates the statement and keeps the selected day', async ({
  page,
}) => {
  await page.goto('/work/rings#gym-crm-interface')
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
