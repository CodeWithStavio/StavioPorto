import { expect, test } from '@playwright/test'
import type { VisitPage } from '../src/lib/visit'

test('location needs fresh permission which can be revoked before submitting an enquiry', async ({ page }) => {
  const visits: { locationConsent?: boolean }[] = []
  const submissions: { locationConsent?: boolean }[] = []
  await page.addInitScript(() => localStorage.setItem('stavio.visit-choice.v1', 'allow-mail-telegram-ga4'))
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort())
  await page.route('**/api/visits', (route) => {
    if (route.request().method() === 'DELETE') return route.fulfill({ status: 204 })
    visits.push(route.request().postDataJSON())
    return route.fulfill({ json: { receipt: 'mock' } })
  })
  await page.route('**/api/contact', (route) => {
    submissions.push(route.request().postDataJSON())
    return route.fulfill({ status: 502 })
  })
  await page.goto('/contact')
  test.skip(!await page.locator('.delivery-note').count() || !await page.locator('.visit-settings').count(),
    'Requires Telegram, SMTP and visit sharing')
  await expect(page.locator('.visit-choice')).toContainText('approximate city and country')
  expect(visits).toHaveLength(0)
  await page.getByRole('button', { name: 'Allow', exact: true }).click()
  await expect.poll(() => visits[0]?.locationConsent).toBe(true)
  const form = page.getByRole('form', { name: 'Contact form' })
  await form.getByLabel('Your name').fill('Nora')
  await form.getByLabel('Email address').fill('nora@example.org')
  await form.getByLabel('Message', { exact: true }).fill('Test')
  const send = form.getByRole('button', { name: 'Send message', exact: true })
  await send.click()
  await expect.poll(() => submissions[0]?.locationConsent).toBe(true)
  await page.getByRole('button', { name: 'Visit privacy' }).click()
  await page.getByRole('button', { name: 'Stop sharing' }).click()
  await send.click()
  await expect.poll(() => submissions.length).toBe(2)
  expect(submissions[1]).not.toHaveProperty('locationConsent')
})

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
  for (const payload of [
    { event: 'cv-download', consent: false },
    { event: 'cv-download', receipt: '123.forged' },
    { event: 'cv-download', reload: true },
    { event: 'arbitrary-notification' },
  ]) {
    const result = await request.post(path, {
      headers, data: { consent: true, pages: [sample], ...payload },
    })
    expect([400, 403]).toContain(result.status())
  }
})

test('CV requests send separate alerts from the header and About, even on the same page', async ({ page }) => {
  const alerts: { event?: string; consent: boolean; pages: VisitPage[]; receipt?: string }[] = []
  await page.route('**/api/visits', (route) => {
    const data = route.request().postDataJSON()
    alerts.push(data)
    if (data.event) return route.fulfill({ status: 204 })
    return route.fulfill({ json: { receipt: 'page-receipt' } })
  })
  await page.goto('/about?secret=never-send')
  test.skip(!await page.locator('.visit-settings').count(), 'Visit reporting is disabled')
  await page.getByRole('button', { name: 'Allow', exact: true }).click()
  await expect.poll(() => alerts.length).toBe(1)
  let count = 0
  for (const link of [page.locator('.site-head .cv'), page.locator('main a[download]')]) {
    const [download] = await Promise.all([page.waitForEvent('download'), link.click()])
    expect(download.suggestedFilename()).toBe('MUSTAFA ALHASSNY.PDF')
    expect(await download.failure()).toBeNull()
    const requests = () => alerts.filter((alert) => alert.event === 'cv-download')
    await expect.poll(() => requests().length).toBe(++count)
    const alert = requests().at(-1)!
    expect(alert.consent).toBe(true)
    expect(alert.pages[0].path).toBe('/about')
    expect(alert.receipt).toBeUndefined()
  }
  expect(alerts.filter((a) => !a.receipt && !a.event)).toHaveLength(1)
  expect(JSON.stringify(alerts)).not.toContain('never-send')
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
  const [cv] = await Promise.all([page.waitForEvent('download'), page.locator('.site-head .cv').click()])
  expect(await cv.failure()).toBeNull()
  await page.getByRole('navigation', { name: 'Main' }).getByText('Work').click()
  await expect(page).toHaveURL('/work')
  await page.reload()
  await page.locator('footer').scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: 'Visit privacy' }).click()
  await expect(page.getByRole('button', { name: 'Allow', exact: true })).toBeVisible()
  expect(calls).toBe(0)
})
