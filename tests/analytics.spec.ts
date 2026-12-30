import { expect, test, type Page } from '@playwright/test'

test.skip(!process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && process.env.VERCEL_ENV !== 'production',
  'Run against a build with GA4 configured')

async function intercept(page: Page) {
  await page.context().route('https://*.posthog.com/**', route => route.abort())
  const tags: string[] = []
  await page.context().route('https://www.googletagmanager.com/**', (route) => {
    tags.push(route.request().url())
    return route.fulfill({ contentType: 'application/javascript', body: '/* stub */' })
  })
  await page.context().route('**/api/visits', (route) => route.fulfill({ json: { receipt: 'page' } }))
  return tags
}

async function commands(page: Page) {
  return page.evaluate(() => (window.dataLayer || []).map((command) =>
    Array.from(command as ArrayLike<unknown>),
  ))
}

async function events(page: Page, name: string) {
  return (await commands(page)).filter(([type, event]) => type === 'event' && event === name)
}

test('GA4 loads only with fresh permission and counts each route and CV request once', async ({ page }) => {
  const tags = await intercept(page)
  await page.addInitScript(() => localStorage.setItem('stavio.visit-choice.v1', 'allow-mail-telegram'))
  await page.goto('/?secret=private-query')
  await expect(page.locator('.visit-choice')).toContainText('Google Analytics')
  expect(tags).toEqual([])
  await page.getByRole('button', { name: 'Allow', exact: true }).click()
  await expect.poll(() => tags.length).toBe(1)
  const id = new URL(tags[0]).searchParams.get('id')
  expect(id).toMatch(/^G-[A-Z0-9]+$/)
  const config = (await commands(page)).filter(([command]) => command === 'config')
  expect(config).toEqual([['config', id, expect.objectContaining({ send_page_view: false })]])
  await page.getByRole('navigation', { name: 'Main' }).getByText('About').click()
  await expect.poll(() => events(page, 'page_view')).toHaveLength(2)
  const [cv] = await Promise.all([page.waitForEvent('download'), page.locator('.site-head .cv').click()])
  expect(await cv.failure()).toBeNull()
  expect(await events(page, 'file_download')).toHaveLength(1)
  expect(JSON.stringify(await commands(page))).not.toContain('private-query')
  await page.getByRole('button', { name: 'Visit privacy' }).click()
  await page.getByRole('button', { name: 'Stop sharing' }).click()
  await page.getByRole('navigation', { name: 'Main' }).getByText('Work').click()
  await expect(page).toHaveURL('/work')
  expect(await events(page, 'page_view')).toHaveLength(2)
  expect(await page.evaluate((id) => Reflect.get(window, 'ga-disable-' + id), id)).toBe(true)
  expect(tags).toHaveLength(1)
})

test('GA4 records successful enquiries without form values or failed attempts', async ({ page }) => {
  await intercept(page)
  let attempts = 0
  await page.route('**/api/contact', (route) =>
    ++attempts === 1 ? route.fulfill({ status: 502 }) : route.fulfill({ json: { sent: true } }))
  await page.goto('/contact')
  const send = page.getByRole('button', { name: 'Send message', exact: true })
  test.skip(!await send.count(), 'Run with SMTP configured')
  await page.getByRole('button', { name: 'Allow', exact: true }).click()
  await expect(page.locator('#stavio-ga4')).toHaveCount(1)
  await page.getByLabel('Your name').fill('Nora')
  await page.getByLabel('Email address').fill('nora@example.org')
  await page.getByLabel('Message', { exact: true }).fill('Private draft')
  await send.click()
  await expect(page.getByRole('form').getByRole('status')).toContainText('Couldn’t send')
  expect(await events(page, 'generate_lead')).toHaveLength(0)
  await send.click()
  await expect(page.getByRole('heading', { name: 'Message sent' })).toBeVisible()
  expect(await events(page, 'generate_lead')).toHaveLength(1)
  expect(JSON.stringify(await commands(page))).not.toMatch(/Nora|nora@example.org|Private draft/)
  await page.getByRole('button', { name: 'Visit privacy' }).click()
  await page.getByRole('button', { name: 'Stop sharing' }).click()
})

test('declining prevents Google tag requests after refresh', async ({ page }) => {
  const tags = await intercept(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'No thanks' }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Visit privacy' }).click()
  await expect(page.getByRole('button', { name: 'Allow', exact: true })).toBeVisible()
  expect(tags).toEqual([])
  expect(await commands(page)).toEqual([])
})
