import { expect, test } from '@playwright/test'
import type { VisitPage } from '../src/lib/visit'

test('visit endpoint rejects untrusted input without sending alerts', async ({ request, baseURL }) => {
  const path = '/api/visits'
  const headers = { Origin: new URL(baseURL!).origin }
  const sample = { path: '/', sections: ['Introduction'], scroll: 0 }
  const post = (pages: unknown, consent = true) =>
    request.post(path, { headers, data: { pages, consent } })
  expect((await request.get(path)).status()).toBe(405)
  expect((await request.post(path, { headers: { Origin: 'https://example.org' }, data: {} })).status()).toBe(403)
  expect((await post([sample], false)).status()).toBe(403)
  for (const invalid of [
    [], [sample, sample], [{ ...sample, sections: ['input@example.org'] }],
    [{ ...sample, path: '/?name=Nora' }], [{ ...sample, scroll: 101 }],
  ]) {
    expect((await post(invalid)).status()).toBe(400)
  }
  const tampered = await request.post(path, {
    headers,
    data: { consent: true, pages: [sample], receipt: '123.forged' },
  })
  expect([403, 503]).toContain(tampered.status())
})

test('new pages and refreshes notify separately while scrolling updates the same alert', async ({ page }) => {
  const reports: { pages: VisitPage[]; receipt?: string; reload: boolean }[] = []
  let revoked = false
  await page.route('**/api/visits', (route) => {
    if (route.request().method() === 'DELETE') {
      revoked = true
      return route.fulfill({ status: 204 })
    }
    reports.push(route.request().postDataJSON())
    return route.fulfill({ json: { receipt: 'test-receipt' } })
  })
  await page.goto('/?secret=never-send')
  test.skip(!await page.locator('.visit-settings').count(), 'Visit reporting is disabled')
  await page.getByRole('button', { name: 'Allow', exact: true }).click()
  await expect.poll(() => reports.length).toBe(1)
  expect(reports[0].receipt).toBeUndefined()
  await page.getByRole('link', { name: 'View work', exact: true }).click()
  await expect.poll(() => reports.at(-1)?.pages[0].sections, { timeout: 8000 }).toContain('rings')
  expect(reports.at(-1)?.pages[0].scroll).toBeGreaterThan(0)
  expect(reports.at(-1)?.receipt).toBe('test-receipt')
  await page.getByRole('navigation', { name: 'Main' }).getByText('Contact').click()
  await page.getByLabel('Your name').fill('Private draft')
  await page.getByLabel('Message', { exact: true }).fill('Do not report this')
  await expect.poll(() => reports.at(-1)?.pages.at(-1)?.path, { timeout: 8000 }).toBe('/contact')
  await page.reload()
  await expect.poll(() => reports.filter((report) => !report.receipt).length).toBe(3)
  const alerts = reports.filter((report) => !report.receipt)
  expect(alerts.map(({ pages }) => pages[0].path)).toEqual(['/', '/contact', '/contact'])
  expect(alerts.map(({ reload }) => reload)).toEqual([false, false, true])
  expect(JSON.stringify(reports)).not.toMatch(/never-send|Private draft|Do not report this/)
  await page.getByRole('button', { name: 'Visit privacy' }).click()
  await page.getByRole('button', { name: 'Stop sharing' }).click()
  await expect.poll(() => revoked).toBe(true)
})

test('a declined visit stays private across navigation and reload', async ({ page }) => {
  let calls = 0
  await page.route('**/api/visits', (route) => {
    calls++
    return route.abort()
  })
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/')
  test.skip(!await page.locator('.visit-settings').count(), 'Visit reporting is disabled')
  await page.getByRole('button', { name: 'No thanks' }).click()
  await page.getByRole('navigation', { name: 'Main' }).getByText('Work').click()
  await expect(page).toHaveURL('/work')
  await page.reload()
  await page.locator('footer').scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: 'Visit privacy' }).click()
  await expect(page.getByRole('button', { name: 'Allow', exact: true })).toBeVisible()
  expect(calls).toBe(0)
})
