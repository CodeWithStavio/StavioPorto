import { test, expect } from '@playwright/test'
import { featured, projects } from '../src/constants'

test('the project index previews the selected product and links to the right edition', async ({
  page,
}) => {
  await page.goto('/')
  const preview = page.locator('.sculpture')
  await page.locator('.project-index a').nth(1).hover()
  await expect(preview).toHaveAccessibleName('Preview project — Two Connect')
  await preview.click()
  const dialog = page.getByRole('dialog', { name: 'Project preview' })
  await expect(dialog.getByRole('heading')).toHaveText('Two Connect')
  const original = dialog.getByRole('link', { name: /Full resolution/ })
  await expect(original).toHaveAttribute('href', '/assets/two-connect/screens/orders.webp')
  await page.keyboard.press('ArrowRight')
  await expect(original).toHaveAttribute('href', '/assets/two-connect/screens/stores.webp')
  await page.keyboard.press('Escape')
  await expect(preview).toBeFocused()
  await page.locator('.project-index a').first().hover()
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
  await page.getByRole('button', { name: 'Preview', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('img', { name: 'Wave artwork' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Next project' }).click()
  await expect(dialog.getByRole('img', { name: 'FUSE artwork' })).toBeVisible()
  await expect(dialog).toContainText('Project 2 / 2')
  await page.keyboard.press('Escape')
  await page.goto('/about')
  await page.locator('.timeline details[open] .preview-launch').click()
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
    if (supported) await expect(shelf.locator('canvas')).toBeVisible()
    await shelf.getByRole('button', { name: 'Next screen' }).click()
    const caption = item.editions[0].shots[['offerly', 'head2toes'].includes(item.slug) ? 0 : 1][1]
    await shelf.getByRole('button', { name: caption }).click()
    await expect(page.getByLabel('Jump to screen')).toHaveValue('1')
    await page.keyboard.press('Escape')
    await expect(shelf).toContainText(caption)
    if (item.slug === 'rings') {
      await page.getByRole('button', { name: 'Gym CRM' }).click()
      await expect(shelf).toContainText('Session calendar')
      await shelf.getByRole('button', { name: 'Previous screen' }).click()
      await expect(shelf).toContainText('Roles and permissions')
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
    [1, 'Fitness profile'],
    [-1, 'Gym discovery'],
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

test('mobile index cycles all project previews and opens the selected project', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  for (let i = 0; i < projects.length; i++) {
    const item = projects[i]
    if (i) await page.getByRole('button', { name: 'Next project preview' }).click()
    const preview = page.getByRole('button', { name: 'Preview project — ' + item.title })
    await expect(preview).toBeInViewport()
    await expect(preview.locator('img').first()).toHaveAttribute(
      'src',
      new RegExp('/assets/' + item.slug + '/'),
    )
  }
  await page.locator('.sculpture').click()
  await expect(page.getByRole('dialog').getByRole('heading')).toHaveText('FUSE')
})

test('homepage accent follows the centred film in both scroll directions and after previewing', async ({
  page,
}) => {
  const colors = [0xff3517, 0x387eff, 0xff7191, 0x24b7da, 0xa579ff]
  const backdrop = page.locator('.backdrop canvas')
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    await page.getByRole('button', { name: 'Gym CRM' }).click()
    if (width < 861) {
      await page.getByRole('button', { name: 'Next project preview' }).click()
    } else {
      await page.locator('.project-index a').nth(1).hover()
    }
    await expect(backdrop).toHaveAttribute('data-focus', String(colors[1]))
    for (const i of [2, 3, 4, 3, 2, 1, 0]) {
      const { slug } = featured[i]
      await page
        .locator('#' + slug + ' video')
        .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await expect(backdrop).toHaveAttribute('data-focus', String(colors[i]))
      await expect(page.locator('.project-index [aria-current]')).toHaveAttribute(
        'href',
        '#' + slug,
      )
    }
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
  const draws = async () => Number(await canvas.getAttribute('data-draws'))
  await expect.poll(draws).toBeGreaterThan(0)
  const initial = await draws()
  const color = await canvas.getAttribute('data-focus')
  const node = await canvas.elementHandle()
  await page.locator('.project-index a').nth(1).focus()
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
  await expect.poll(draws).toBeGreaterThan(idle)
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
  await expect(page.locator('.identity')).toBeVisible()
  await expect(page.locator('.backdrop canvas')).not.toHaveAttribute('data-live', 'true')
  await expect(page.locator('.sculpture img')).toBeVisible()
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Contact' })
    .click()
  const form = page.getByRole('form', { name: 'Email draft' })
  await expect(form.locator('img,canvas')).toHaveCount(0)
  await form.getByRole('button', { name: 'Other' }).click()
  await expect(form.getByRole('textbox', { name: 'Message' })).toHaveAttribute(
    'placeholder',
    'What’s on your mind?',
  )
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Home' }).click()
  await expect(page.locator('.identity')).toBeVisible()
})
