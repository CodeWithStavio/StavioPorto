import { test, expect } from '@playwright/test'
import sharp from 'sharp'
import { featured, projects } from '../src/constants'
import { projectColor } from '../src/lib/project-colors'

test('interior glass follows the filter, focused project and case study without motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const glass = page.locator('.page-glass')
  await page.goto('/work')
  await page.getByRole('button', { name: 'Research' }).click()
  await expect(glass).toHaveCSS('--glass-color', projectColor('wave'))
  const fuse = page.locator('#fuse .archive-row')
  await fuse.focus()
  await expect(glass).toHaveCSS('--glass-color', projectColor('fuse'))
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/work/fuse')
  await expect(glass).toHaveCSS('--glass-color', projectColor('fuse'))
  const edges = await glass.evaluate((el) =>
    ['::before', '::after'].map((edge) => getComputedStyle(el, edge).backgroundColor),
  )
  expect(edges[0]).toBe(edges[1])
  expect(edges[0]).not.toBe('rgba(0, 0, 0, 0)')
  const nav = page.getByRole('navigation', { name: 'Main' })
  await nav.getByRole('link', { name: 'About' }).click()
  await expect(glass).toHaveAttribute('data-page', 'about')
  await expect(glass).not.toHaveCSS('--glass-color', projectColor('fuse'))
  await nav.getByRole('link', { name: 'Home' }).click()
  await expect(glass).toHaveCount(0)
})

test('the project index previews the selected product and links to the right edition', async ({
  page,
}) => {
  await page.goto('/work')
  const preview = page.locator('.preview-launch')
  await preview.click()
  const dialog = page.getByRole('dialog', { name: 'Project preview' })
  await dialog.getByRole('button', { name: 'Next project', exact: true }).click()
  await expect(dialog.getByRole('heading')).toHaveText('Two Connect')
  const original = dialog.getByRole('link', { name: /Full resolution/ })
  await expect(original).toHaveAttribute('href', '/assets/two-connect/screens/orders.webp')
  await page.keyboard.press('ArrowRight')
  await expect(original).toHaveAttribute('href', '/assets/two-connect/screens/stores.webp')
  await page.keyboard.press('Escape')
  await expect(preview).toBeFocused()
  await preview.click()
  await dialog.getByRole('button', { name: 'Gym CRM' }).click()
  await expect(original).toHaveAttribute('href', '/assets/rings-crm/screens/sessions.webp')
  await dialog.getByRole('link', { name: /Open case study/ }).click()
  await expect(page).toHaveURL('/work/rings#gym-crm')
  await expect(page.getByRole('button', { name: 'Gym CRM' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('project previews respect filters, employers and expertise', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/work')
  await page.getByRole('button', { name: 'Research' }).click()
  await page.getByRole('button', { name: 'Preview projects', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('img', { name: 'Wave artwork' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Next project' }).click()
  await expect(dialog.getByRole('img', { name: 'FUSE artwork' })).toBeVisible()
  await expect(dialog).toContainText('Project 2 / 2')
  await page.keyboard.press('Escape')
  await page.goto('/about')
  await expect(page.locator('.timeline details[open]')).toHaveCount(0)
  const lead = page.locator('.timeline details').filter({ hasText: 'Tech Lead' })
  await lead.locator('summary').click()
  await lead.locator('.preview-launch').click()
  await expect(dialog.getByRole('heading')).toHaveText('Rings')
  await expect(dialog).toContainText('Project 1 / 2')
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThan(2)
  await page.goto('/expertise/cross-platform')
  await page.getByRole('button', { name: 'Preview projects' }).click()
  await expect(dialog).toContainText('Project 1 / 3')
  await dialog.getByRole('button', { name: 'Next project' }).click()
  await expect(dialog.getByRole('heading')).toHaveText('Head2Toes')
})

test('carousels open the selected image, reset by edition and keep grid access', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const supported = await page.evaluate(
    () => !!document.createElement('canvas').getContext('webgl2'),
  )
  for (const item of featured) {
    await page.goto('/work/' + item.slug)
    await page.getByRole('button', { name: 'Carousel', exact: true }).click()
    const shelf = page.locator('#product-screens .shelf')
    await shelf.scrollIntoViewIfNeeded()
    if (!item.editions[0].portrait) await expect(shelf.locator('.macbook')).toBeVisible()
    else if (supported) await expect(shelf.locator('canvas')).toBeVisible()
    await shelf.getByRole('button', { name: 'Next screen' }).click()
    const caption = item.editions[0].shots[item.slug === 'offerly' ? 0 : 1][1]
    await shelf.getByRole('button', { name: caption }).click()
    await expect(page.getByLabel('Jump to screen')).toHaveValue('1')
    await page.keyboard.press('Escape')
    await expect(shelf).toContainText(caption)
    if (item.slug === 'rings') {
      await page.getByRole('button', { name: 'Gym CRM' }).click()
      await expect(shelf).toContainText('Session calendar')
      await shelf.getByRole('button', { name: 'Previous screen' }).click()
      await expect(shelf).toContainText('Earnings')
    }
    await page.getByRole('button', { name: 'Grid', exact: true }).click()
    await expect(page.locator('.thumbs')).toBeVisible()
  }
})

test('dragging a screen steps once and wraps in both directions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/work/rings')
  await page.getByRole('button', { name: 'Carousel', exact: true }).click()
  const shelf = page.locator('#product-screens .shelf-art')
  await shelf.scrollIntoViewIfNeeded()
  const box = (await shelf.boundingBox())!
  for (const [direction, caption] of [
    [1, 'Optional extras'],
    [-1, 'Class discovery'],
  ] as const) {
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + direction * box.width * 0.3, y, { steps: 10 })
    await page.mouse.up()
    await expect(page.locator('.shelf-controls')).toContainText(caption)
  }
})

test('mobile gallery includes a demo and matching case for every project', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/work')
  for (const item of projects) {
    const scene = page.locator('#' + item.slug)
    await expect(scene.locator('.quick-demo')).toHaveAttribute(
      'href',
      '/work/' + item.slug + '#interface',
    )
    await expect(scene.locator('.project-link')).toHaveAttribute('href', '/work/' + item.slug)
    await scene.locator('.project-link').click()
    await expect(page).toHaveURL('/work/' + item.slug)
    await expect(page.locator('video')).toHaveCount(0)
    await page.goBack()
    await expect(scene).toBeInViewport()
  }
})
test('homepage accent tracks the project in the center while scrolling both ways', async ({
  page,
}) => {
  const colors = [0xff3517, 0x387eff, 0xff7191, 0x24b7da, 0xa579ff]
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    for (const i of [1, 2, 3, 4, 3, 2, 1, 0]) {
      await page
        .locator('#' + featured[i].slug)
        .evaluate((el) => el.scrollIntoView({ block: 'center' }))
      await expect(page.locator('.backdrop canvas')).toHaveAttribute(
        'data-focus',
        String(colors[i]),
      )
    }
  }
})
test('the project light remains visible behind full-width project copy', async ({ page }) => {
  test.skip(!(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('.backdrop canvas')).toHaveCSS('opacity', '1')
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 })
    const project = page.locator('#two-connect')
    await project.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await expect(page.locator('.backdrop canvas')).toHaveAttribute('data-focus', String(0x387eff))
    const copy = project.locator('.project-copy')
    const bounds = (await copy.boundingBox())!
    // Check rendered pixels. A live canvas can still be buried under the banner.
    const clip = {
      ...bounds,
      height: (await project.locator('.project-actions').boundingBox())!.y - bounds.y,
    }
    const capture = async (style: string) =>
      sharp(await page.screenshot({ clip, style }))
        .raw()
        .toBuffer()
    const hidden = await capture('.backdrop { visibility: hidden !important }')
    // A scroll can commit before the next WebGL frame blends the new tint.
    await expect
      .poll(async () => {
        const visible = await capture('')
        let changed = 0
        for (let i = 0; i < visible.length; i++) {
          if (Math.abs(visible[i] - hidden[i]) > 5) changed++
        }
        return changed / visible.length
      }, { message: 'visible light at ' + width })
      .toBeGreaterThan(0.01)
  }
})

test('one backdrop follows the selected project, settles when idle and respects reduced motion', async ({
  page,
}) => {
  test.skip(!(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))))
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    gl.drawElements = new Proxy(gl.drawElements, {
      apply(draw, ctx, args) {
        const canvas = ctx.canvas as HTMLCanvasElement
        if (canvas.closest('.backdrop'))
          canvas.dataset.draws = String(1 + Number(canvas.dataset.draws || 0))
        return Reflect.apply(draw, ctx, args)
      },
    })
  })
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const canvas = page.locator('.backdrop canvas')
  await expect(canvas).toHaveAttribute('data-live', 'true')
  await expect(canvas).toHaveCSS('pointer-events', 'none')
  await expect(canvas).toHaveCSS('opacity', '1')
  await expect(page.locator('.introduction canvas')).toHaveCount(0)
  const draws = async () => Number(await canvas.getAttribute('data-draws'))
  await expect.poll(draws).toBeGreaterThan(0)
  const initial = await draws()
  const color = await canvas.getAttribute('data-focus')
  const node = await canvas.elementHandle()
  await page.locator('#two-connect').evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await expect(canvas).not.toHaveAttribute('data-focus', color!)
  const two = await canvas.getAttribute('data-focus')
  await expect.poll(draws).toBeGreaterThan(initial)
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work' }).click()
  await page.locator('a.archive-row[href="/work/two-connect"]').hover()
  await expect(canvas).toHaveAttribute('data-focus', two!)
  await page.locator('a.archive-row[href="/work/two-connect"]').click()
  await expect(page).toHaveURL('/work/two-connect')
  await expect(canvas).toHaveAttribute('data-focus', two!)
  await expect(canvas).toHaveCount(1)
  expect(await node!.evaluate((el) => el.isConnected)).toBe(true)
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' }).click()
  await expect(page.locator('.profile-intro')).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, 600))
  await expect
    .poll(async () => {
      const before = await draws()
      await page.waitForTimeout(220)
      return (await draws()) - before
    })
    .toBe(0)
  const idle = await draws()
  await page.mouse.move(110, 325)
  // Interior lighting stays still. Only the home glass catches the pointer.
  await page.waitForTimeout(160)
  expect(await draws()).toBe(idle)
  await page.goto('/')
  await expect(canvas).toHaveAttribute('data-live', 'true')
  await expect(canvas).toHaveCSS('opacity', '1')
  const clip = { x: 444, y: 100, width: 96, height: 94 }
  const pixels = async () => sharp(await page.screenshot({ clip })).removeAlpha().raw().toBuffer()
  const before = await pixels()
  const change = async () => {
    const frame = await pixels()
    return frame.reduce((sum, value, i) => sum + Math.abs(value - before[i]), 0) / frame.length
  }
  await page.mouse.move(492, 147, { steps: 8 })
  await expect.poll(change).toBeGreaterThan(8)
  await page.mouse.move(4, 20)
  await expect.poll(change).toBeLessThan(1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(canvas).toBeHidden()
  await expect(canvas).not.toHaveAttribute('data-live', 'true')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(canvas).toHaveAttribute('data-live', 'true')
})

test('old design preferences cannot displace the default site, even without WebGL', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    localStorage.setItem('design', 'desktop')
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/?theme=terminal')
  await expect(page.getByRole('button', { name: 'Themes', exact: true })).toHaveCount(0)
  await expect(page.locator('.opening')).toBeVisible()
  await expect(page.locator('.backdrop canvas')).not.toHaveAttribute('data-live', 'true')
  await expect(page.locator('.highlight img').first()).toBeVisible()
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Contact' })
    .click()
  const form = page.getByRole('form', { name: 'Contact form' })
  await expect(form.locator('img,canvas')).toHaveCount(0)
  await expect(form.getByRole('button', { name: 'Other' })).toHaveCount(0)
  await expect(form.getByRole('textbox', { name: 'Message' })).toHaveAttribute(
    'placeholder',
    'What would you like to discuss?',
  )
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Home' }).click()
  await expect(page.locator('.opening')).toBeVisible()
})
