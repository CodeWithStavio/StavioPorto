import { expect, test } from '@playwright/test'

test('contact fields highlight on hover and guide corrections without sending', async ({ page }) => {
  let attempts = 0
  await page.route('**/api/contact', (route) => {
    attempts++
    return route.abort()
  })
  await page.goto('/contact')
  const form = page.getByRole('form', { name: 'Contact form' })
  const name = form.getByLabel('Your name')
  const email = form.getByLabel('Email address')
  const message = form.getByLabel('Message', { exact: true })
  const surfaces = form.locator('.field-surface')
  await expect(surfaces).toHaveCount(3)
  for (const surface of await surfaces.all()) {
    const rest = await surface.evaluate((node) => getComputedStyle(node).backgroundColor)
    await surface.hover()
    await expect(surface).not.toHaveCSS('background-color', rest)
  }
  await form.locator('.send .primary').click()
  await expect(name).toBeFocused()
  await expect(name).toHaveAccessibleDescription('Enter your name.')
  await expect(email).toHaveAccessibleDescription('Enter a valid email address.')
  await expect(message).toHaveAccessibleDescription('Enter a message.')
  await name.fill('Nora')
  await page.keyboard.press('Tab')
  await expect(email).toBeFocused()
  await expect(email).toHaveCSS('outline-style', 'solid')
  await email.fill('nora@example')
  await expect(email).toHaveAttribute('aria-invalid', 'true')
  await email.fill('nora@example.org')
  await message.fill('   ')
  await expect(message).toHaveAttribute('aria-invalid', 'true')
  await message.fill('Hello')
  await expect(form.locator('.field-error')).toHaveCount(0)
  await expect(form.getByText('5 / 1200')).toBeVisible()
  expect(attempts).toBe(0)
})

test('contact endpoint rejects unsupported and malformed requests', async ({
  request,
  baseURL,
}) => {
  const path = '/api/contact'
  const headers = { Origin: new URL(baseURL!).origin }
  expect((await request.get(path)).status()).toBe(405)
  expect(
    (await request.post(path, { headers: { Origin: 'https://example.org' }, data: {} })).status(),
  ).toBe(403)
  expect((await request.post(path, { headers, data: 'text' })).status()).toBe(415)
  expect(
    (await request.post(path, { headers, data: { message: 'x'.repeat(13000) } })).status(),
  ).toBe(413)
  const sample = { name: 'Nora', email: 'nora@example.org', message: 'Test' }
  for (const invalid of [
    { name: '  ' },
    { name: 'Nora\r\nCc: other@example.org' },
    { email: 'not an email' },
    { email: 'a@example.org,b@example.org' },
    { message: '  ' },
    { message: 'x'.repeat(1201) },
    { website: 'spam' },
  ]) {
    const result = await request.post(path, { headers, data: { ...sample, ...invalid } })
    expect(result.status()).toBe(400)
  }
})

test('automatic sending preserves a failed message and clears it only on success', async ({
  page,
}) => {
  let attempts = 0
  await page.route('**/api/contact', async (route) => {
    expect(route.request().method()).toBe('POST')
    expect(route.request().postDataJSON()).toEqual({
      name: 'Nora',
      email: 'nora@example.org',
      message: 'Project enquiry',
      website: '',
    })
    attempts++
    if (attempts === 1) await route.fulfill({ status: 502 })
    else await route.fulfill({ json: { sent: true } })
  })
  await page.goto('/contact')
  const form = page.getByRole('form', { name: 'Contact form' })
  const send = form.getByRole('button', { name: 'Send message' })
  test.skip(!(await send.count()), 'SMTP is unconfigured and this instance uses email drafts')
  await form.getByLabel('Your name').fill('Nora')
  await form.getByLabel('Email address').fill('nora@example.org')
  const message = form.getByLabel('Message', { exact: true })
  await message.fill('Project enquiry')
  await send.click()
  await expect(form.getByRole('status')).toContainText('Couldn’t send')
  await expect(message).toHaveValue('Project enquiry')
  await expect(form.locator('.sent-mark')).toHaveCount(0)
  await expect(form.getByText('Open email draft')).toBeVisible()
  await send.click()
  await expect(form.getByRole('heading', { name: 'Message sent' })).toBeFocused()
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Message sent')
  await expect(form.getByRole('link', { name: 'View work' })).toHaveAttribute('href', '/work')
  await expect(form.locator('.sent-mark svg')).toBeVisible()
  await expect(form.locator('.sent-mark canvas')).toBeHidden()
  const animations = await form.locator('.sent-receipt').evaluate(
    (node) => node.getAnimations({ subtree: true }).length,
  )
  expect(animations).toBe(0)
  await form.getByText('Write another message').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Get in touch')
  await expect(form.getByLabel('Your name')).toBeFocused()
  await expect(message).toHaveValue('')
  await expect(page).toHaveURL('/contact')
  expect(attempts).toBe(2)
})

test('the mobile confirmation waits for acceptance and survives loss of WebGL', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  let accept!: () => void
  const accepted = new Promise<void>((resolve) => {
    accept = resolve
  })
  await page.route('**/api/contact', async (route) => {
    await accepted
    await route.fulfill({ json: { sent: true } })
  })
  await page.goto('/contact')
  const form = page.getByRole('form', { name: 'Contact form' })
  const send = form.getByRole('button', { name: 'Send message' })
  test.skip(!(await send.count()), 'SMTP is unconfigured and this instance uses email drafts')
  await form.getByLabel('Your name').fill('Nora')
  await form.getByLabel('Email address').fill('nora@example.org')
  await form.getByLabel('Message', { exact: true }).fill('Project enquiry')
  await send.click()
  const height = await form.evaluate((node) => node.clientHeight)
  await expect(form.getByRole('button', { name: 'Sending' })).toBeDisabled()
  const canvas = form.locator('.sent-mark canvas')
  const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))
  if (webgl) await expect(canvas).toHaveAttribute('data-live', 'true')
  await expect(form.locator('.sent-mark')).toBeHidden()
  await expect(form.getByRole('heading', { name: 'Message sent' })).toHaveCount(0)
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  accept()
  const heading = form.getByRole('heading', { name: 'Message sent' })
  await expect(heading).toBeFocused()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await expect(form.locator('.sent-mark')).toBeInViewport({ ratio: 0.99 })
  await expect(form.getByRole('button', { name: 'Write another message' })).toBeInViewport()
  const lines = await heading.evaluate((node) =>
    Math.round(node.getBoundingClientRect().height / parseFloat(getComputedStyle(node).lineHeight)),
  )
  expect(lines).toBe(1)
  expect(await form.evaluate((node) => node.clientHeight)).toEqual(height)
  if (webgl) {
    await expect(canvas).toBeVisible()
    await expect(form.locator('.sent-mark svg')).toBeHidden()
    await canvas.dispatchEvent('webglcontextlost')
  }
  await expect(form.locator('.sent-mark svg')).toBeVisible()
  await expect(canvas).toBeHidden()
  await form.getByRole('button', { name: 'Write another message' }).click()
  await expect(canvas).toHaveCount(0)
  await expect(form.getByLabel('Your name')).toBeFocused()
})
