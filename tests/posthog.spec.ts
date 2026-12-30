import { expect, test, type Page } from '@playwright/test'
import { gunzipSync } from 'node:zlib'
import { readFile } from 'node:fs/promises'
import type { VisitUpdate } from '../src/lib/visit'

test.describe.configure({ mode: 'parallel' })

test.skip(!process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.VERCEL_ENV !== 'production',
  'Run against a build with a test PostHog token')

// Run the installed SDK and recorder against local fixtures. Never send test visits.
async function intercept(page: Page) {
  const events: { event: string; properties: Record<string, unknown> }[] = []
  const visits: VisitUpdate[] = []
  const paths: string[] = []
  const context = page.context()
  await context.route('https://www.googletagmanager.com/**', route => route.abort())
  await context.route('**/api/visits', route => {
    if (route.request().method() === 'POST') visits.push(route.request().postDataJSON())
    return route.fulfill({ status: 204 })
  })
  await context.route('https://*.posthog.com/**', async route => {
    const req = route.request()
    const { pathname } = new URL(req.url())
    paths.push(pathname)
    if (pathname.endsWith('/config')) return route.fulfill({ json: {
      sessionRecording: { endpoint: '/s/', sampleRate: '1', minimumDurationMilliseconds: 0 },
      capturePerformance: false, heatmaps: true, hasFeatureFlags: false, supportedCompression: ['gzip-js'],
    } })
    if (pathname.endsWith('.js')) {
      const file = pathname.split('/').pop()
      if (!file || !/^(lazy-recorder|recorder|recorder-v2|dead-clicks-autocapture)\.js$/.test(file)) return route.abort()
      return route.fulfill({ contentType: 'application/javascript', body: await readFile('node_modules/posthog-js/dist/' + file) })
    }
    const body = req.postDataBuffer()
    if (body && req.method() === 'POST') {
      const raw = body[0] === 31 ? gunzipSync(body).toString() : body.toString()
      const data = raw.startsWith('data=') ? Buffer.from(new URLSearchParams(raw).get('data')!, 'base64').toString() : raw
      const value = JSON.parse(data)
      events.push(...(Array.isArray(value) ? value : value.batch ?? [value]))
    }
    return route.fulfill({ json: { status: 1 } })
  })
  return { paths, visits, events }
}

test('PostHog waits for permission, reports project engagement, and leaves replay off', async ({ page }) => {
  const { paths, events, visits } = await intercept(page)
  await page.goto('/work/rings?secret=hidden-query&utm_campaign=job-35#interface')
  const replay = page.getByRole('checkbox', { name: /masked session replay/ })
  await expect(replay).not.toBeChecked()
  expect(paths).toEqual([])
  await page.getByRole('button', { name: 'Allow', exact: true }).click()
  await page.locator('#interface .rise button:visible:enabled').first().click()
  await expect.poll(() => events.map(e => e.event), { timeout: 10000 }).toContain('demo_used')
  expect(events.filter(e => e.event === '$pageview')).toHaveLength(1)
  expect(events.find(e => e.event === 'case_study_viewed')?.properties).toMatchObject({
    project: 'rings', source_group: 'Application', job_tag: 'job-35', $pathname: '/work/rings',
  })
  expect(JSON.stringify(events)).not.toMatch(/hidden-query|#interface|\$snapshot/)
  expect(paths.some(path => path.includes('recorder'))).toBe(false)
  expect(visits.some(v => v.replay)).toBe(false)
  await page.getByRole('button', { name: 'Visit privacy' }).click()
  await page.getByRole('button', { name: 'Stop sharing' }).click()
  await expect.poll(async () => (await page.context().cookies()).filter(c => c.name.startsWith('ph_'))).toHaveLength(0)
})

test('replay requires a separate choice and omits contact drafts and query values', async ({ page }) => {
  const { paths, events, visits } = await intercept(page)
  await page.goto('/contact?secret=private-query')
  await page.getByRole('checkbox', { name: /masked session replay/ }).check()
  await page.getByRole('button', { name: 'Allow', exact: true }).click()
  await expect.poll(() => paths.some(p => p.includes('recorder')), { timeout: 10000 }).toBe(true)
  await page.getByLabel('Your name').fill('Hidden Client Name')
  await page.getByLabel('Message', { exact: true }).fill('Confidential test message')
  await page.getByRole('navigation', { name: 'Main' }).getByText('About').click()
  await page.mouse.wheel(0, 390)
  await expect.poll(() => events.some(e => e.event === '$snapshot'), { timeout: 18000 }).toBe(true)
  expect(JSON.stringify(events)).not.toMatch(/Hidden Client Name|Confidential test message|private-query/)
  if (process.env.VISIT_ALERTS === 'true') {
    await expect.poll(() => visits.some(v => v.replay && v.visitor), { timeout: 7000 }).toBe(true)
  }
})
