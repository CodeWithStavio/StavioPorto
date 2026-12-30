import { expect, test } from '@playwright/test'
import type { VisitUpdate } from '../src/lib/visit'

test.beforeEach(async ({ context }) => {
  await context.route('https://*.posthog.com/**', route => route.abort())
  await context.route('https://www.googletagmanager.com/**', route => route.abort())
})

test('phone privacy controls stay clear of the hero and work without granting consent', async ({ page }) => {
  const requests: string[] = []
  await page.route(/\/api\/visits|www\.googletagmanager\.com/, (route) => {
    requests.push(route.request().url())
    return route.abort()
  })
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/')
  test.skip(!await page.locator('.visit-settings').count(), 'Privacy settings are disabled')
  const panel = page.getByRole('complementary', { name: 'Visit privacy' })
  const details = panel.getByRole('button', { name: 'Details' })
  const info = panel.locator('#visit-details')
  await expect(details).toHaveAttribute('aria-expanded', 'false')
  await expect(info).toBeHidden()
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [[320, 568], [390, 844], [568, 320]]) {
    await page.setViewportSize({ width, height })
    await expect(panel).toBeInViewport({ ratio: 1 })
    const box = (await panel.boundingBox())!
    expect(box.height).toBeLessThan(160)
    for (const target of await page.locator('.intro-content h1, .intro-content a').all()) {
      const rect = (await target.boundingBox())!
      expect(box.y + box.height <= rect.y || box.x >= rect.x + rect.width).toBe(true)
    }
    await details.click()
    await expect(info).toBeVisible()
    for (const button of await panel.getByRole('button').all()) {
      await expect(button).toBeInViewport({ ratio: 1 })
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    }
    await details.click()
  }
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  const privacy = page.getByRole('button', { name: 'Visit privacy' })
  await privacy.click()
  await expect(details).toBeFocused()
  await details.press('Enter')
  await expect(info).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(privacy).toBeFocused()
  expect(requests).toEqual([])
  expect(await page.evaluate(() => localStorage.getItem('stavio.visit-choice.v1'))).toBeNull()
})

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
  await expect(page.locator('#visit-summary')).toContainText('approximate location')
  await page.locator('.visit-choice').getByRole('button', { name: 'Details' }).click()
  await expect(page.getByText(/approximate city and country/)).toBeVisible()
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
  for (const payload of [
    { actions: ['other'] }, { seconds: -1 }, { replay: 'https://example.com' },
    { source: 'email@example.com' }, { campaign: 'job-3?t=abc' }, { sections: ['private'] },
  ]) {
    const data = { consent: true, source: 'Google', actions: [], seconds: 1, ...sample, ...payload }
    expect((await request.post(path, { headers, data })).status()).toBe(400)
  }
})

test('CV requests update the current visit without shipping arbitrary query values', async ({ page }) => {
  const alerts: VisitUpdate[] = []
  await page.route('**/api/visits', route => {
    alerts.push(route.request().postDataJSON())
    return route.fulfill({ status: 204 })
  })
  await page.goto('/about?utm_campaign=job-35&secret=never-send')
  test.skip(!await page.locator('.visit-settings').count(), 'Visit reporting is disabled')
  await page.getByRole('button', { name: 'Allow', exact: true }).click()
  await expect.poll(() => alerts.length).toBeGreaterThan(0)
  for (const link of [page.locator('.site-head .cv'), page.locator('main a[download]')]) {
    const count = alerts.length
    const [download] = await Promise.all([page.waitForEvent('download'), link.click()])
    expect(download.suggestedFilename()).toBe('MUSTAFA ALHASSNY.PDF')
    expect(await download.failure()).toBeNull()
    await expect.poll(() => alerts.length).toBeGreaterThan(count)
    expect(alerts.at(-1)).toMatchObject({
      path: '/about', actions: ['cv_requested'], source: 'Application', campaign: 'job-35',
    })
  }
  expect(JSON.stringify(alerts)).not.toContain('never-send')
})

test('page updates contain named sections and never include draft fields', async ({ page }) => {
  const reports: VisitUpdate[] = []
  let revoked = false
  await page.route('**/api/visits', route => {
    if (route.request().method() === 'DELETE') revoked = true
    else reports.push(route.request().postDataJSON())
    return route.fulfill({ status: 204 })
  })
  await page.goto('/?secret=never-send')
  test.skip(!await page.locator('.visit-settings').count(), 'Visit reporting is disabled')
  await page.getByRole('button', { name: 'Allow', exact: true }).click()
  await expect.poll(() => reports.length).toBeGreaterThan(0)
  await page.getByRole('link', { name: 'View work', exact: true }).click()
  await expect.poll(() => reports.at(-1)?.sections, { timeout: 8000 }).toContain('rings')
  expect(reports.at(-1)?.scroll).toBeGreaterThan(0)
  await page.getByRole('navigation', { name: 'Main' }).getByText('Contact').click()
  await page.getByLabel('Your name').fill('Private draft')
  await page.getByLabel('Message', { exact: true }).fill('Do not report this')
  await expect.poll(() => reports.at(-1)?.path).toBe('/contact')
  const before = reports.length
  await page.reload()
  await expect.poll(() => reports.length).toBeGreaterThan(before)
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
