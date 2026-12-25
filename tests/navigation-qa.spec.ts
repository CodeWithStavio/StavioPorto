import { expect, test } from '@playwright/test'

for (const width of [390, 1440]) {
  test('Back restores the selected homepage project at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    await page.goto('/')
    if (width > 860) await page.locator('.index-more').click()
    for (const [slug, selector, path] of [
      ['fuse', '.film-open', '/films/fuse'],
      ['wave', '.demo-link', '/work/wave#interface'],
      ['wave', '.project-preview', '/work/wave'],
    ]) {
      if (width === 390) await page.locator('.work-jump').selectOption(slug)
      else await page.locator('.project-index a[href="#' + slug + '"]').click()
      await expect(page).toHaveURL('/#' + slug)
      const target = page.locator('#' + slug)
      await expect(target).toBeInViewport()
      await target.locator(selector).click()
      await expect(page).toHaveURL(path)
      await expect(page.locator('.mast a[aria-current]')).toHaveText('Work')
      await page.goBack()
      await expect(page).toHaveURL('/#' + slug)
      await expect(page.locator('.mast a[aria-current]')).toHaveText('Home')
      await expect(target.locator('video')).toBeInViewport()
    }
  })
}
test('only the foreground preview plays on a tall desktop, and pause survives scroll', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 1400 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const playing = () =>
    page
      .locator('video')
      .evaluateAll((videos) =>
        videos.filter((v) => !(v as HTMLVideoElement).paused).map((v) => v.closest('article')?.id),
      )
  await expect.poll(playing).toHaveLength(1)
  for (const slug of ['two-connect', 'fuse', 'rings']) {
    await page
      .locator('#' + slug + ' video')
      .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await expect.poll(playing).toEqual([slug])
  }
  await page.locator('#rings .film-toggle').click()
  await page.mouse.wheel(0, 20)
  await expect.poll(playing).toEqual([])
})
test('chapter selection and replay stay aligned with the final verdict', async ({ page }) => {
  await page.goto('/films/wave')
  const player = page.locator('.watch video')
  await expect(player).toHaveJSProperty('paused', true)
  const last = page.locator('#scenes button').last()
  await last.click()
  await expect(last).toHaveAttribute('aria-current', 'step')
  await player.evaluate((v: HTMLVideoElement) => {
    v.currentTime = 10.9
  })
  await expect(player).toHaveJSProperty('ended', true)
  await expect(page.locator('.watch-surface')).toHaveCSS('opacity', '1')
  await page.getByRole('button', { name: 'Replay', exact: true }).click()
  await expect(player).toHaveJSProperty('paused', false)
  await expect(page.locator('#scenes button').first()).toHaveAttribute('aria-current', 'step')
  await expect(page.locator('.watch-surface')).toHaveCSS('opacity', '0')
})

test('all ten previews keep primary actions reachable on a short phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/work')
  await page.locator('.preview-launch').click()
  const dialog = page.locator('.browser-dialog')
  for (let i = 0; i < 10; i++) {
    await expect(dialog.locator('.browser-case')).toBeInViewport({ ratio: 1 })
    await expect(dialog.locator('.browser-demo')).toBeInViewport({ ratio: 1 })
    await dialog.getByRole('button', { name: 'Next project', exact: true }).click()
  }
})

test('closing a gallery from the bottom controls brings its film back into view', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/work/two-connect')
  const film = page.locator('.film')
  const trigger = film.locator('.film-open')
  await trigger.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
  await trigger.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(film).toBeInViewport({ ratio: 0.98 })
  await expect(film.locator('video')).toHaveJSProperty('paused', false)
})
