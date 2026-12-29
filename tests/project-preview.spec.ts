import { test, expect } from '@playwright/test'
import { projects } from '../src/constants'

test('all project previews fit at phone width and link to their own case and demo', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/work')
  await page.getByRole('button', { name: 'Preview projects', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Project preview' })
  for (const project of projects) {
    await expect(dialog.getByRole('heading')).toHaveText(project.title)
    const path = '/work/' + project.slug
    await expect(dialog.getByRole('link', { name: 'Open case study' })).toHaveAttribute(
      'href',
      path,
    )
    await expect(dialog.getByRole('link', { name: 'Try demo' })).toHaveAttribute(
      'href',
      path + '#interface',
    )
    for (const edition of project.editions ?? []) {
      if (project.editions!.length > 1)
        await dialog.getByRole('button', { name: edition.name }).click()
      const i = edition.shots.length - 1
      await dialog.getByRole('button', { name: 'Show screen ' + (i + 1), exact: true }).click()
      const [id, title] = edition.shots[i]
      const base = '/assets/' + edition.folder
      await expect(dialog.getByRole('img', { name: title })).toHaveAttribute(
        'src',
        base + (edition.portrait && !edition.storeListing ? '/iphone/' : '/screens/') + id + '.webp',
      )
      await expect(dialog.getByRole('link', { name: 'Full resolution' })).toHaveAttribute(
        'href',
        base + '/screens/' + id + '.webp',
      )
      await dialog.getByRole('button', { name: 'Next screen' }).click()
      await expect(
        dialog.getByRole('button', { name: 'Show screen 1', exact: true }),
      ).toHaveAttribute('aria-pressed', 'true')
    }
    expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThan(2)
    expect(await dialog.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThan(2)
    await dialog.getByRole('button', { name: 'Next project', exact: true }).click()
  }
  await expect(dialog.getByRole('heading')).toHaveText(projects[0].title)
  await page.setViewportSize({ width: 1180, height: 665 })
  expect(await dialog.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThan(2)
})
