import { expect, test } from '@playwright/test'
import { loadEnvConfig } from '@next/env'
import sharp from 'sharp'
import { expertise, featured, illustrated, projects } from '../src/constants'

const editions = featured.flatMap((p) => p.editions)
const filmSlugs = [...editions.map((e) => e.folder), ...illustrated.map((p) => p.slug)]
const routes = [
  '/',
  '/about',
  '/contact',
  '/lab',
  '/work',
  ...projects.map((p) => '/work/' + p.slug),
  ...expertise.map((item) => '/expertise/' + item.slug),
  ...filmSlugs.map((slug) => '/films/' + slug),
]
const origin = 'https://www.stavio.dev'
const { combinedEnv } = loadEnvConfig(process.cwd())
const shareOrigin = new URL(combinedEnv.SOCIAL_PREVIEW_ORIGIN || origin).origin

test('the sitemap, crawler rules and reading index cover the public site', async ({
  request,
  page,
}) => {
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Sitemap: ' + origin + '/sitemap.xml')
  expect(robots).not.toContain('Disallow: /_next')
  const groups = robots.split(/\n\n/)
  for (const agent of ['*', 'OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot', 'ChatGPT-User']) {
    expect(groups.find((g) => g.includes('User-Agent: ' + agent + '\n'))).toContain('Allow: /')
  }
  expect(groups.find((g) => g.includes('User-Agent: GPTBot'))).toMatch(/Disallow: \/$/)
  const index = await (await request.get('/llms.txt')).text()
  const xml = await (await request.get('/sitemap.xml')).text()
  const { urls, images, films, posters } = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, 'application/xml')
    const values = (tag: string) =>
      Array.from(doc.getElementsByTagName(tag), (el) => el.textContent!)
    return {
      urls: values('loc'),
      images: values('image:loc'),
      films: values('video:content_loc'),
      posters: values('video:thumbnail_loc'),
    }
  }, xml)
  expect(urls.sort()).toEqual(routes.map((p) => origin + p).sort())
  for (const url of urls) expect(index).toContain('](' + url + ')')
  expect(new Set(images).size).toBe(
    editions.reduce((n, e) => n + e.shots.length, projects.filter((p) => p.image).length),
  )
  expect(films).toHaveLength(filmSlugs.length)
  expect(posters).toHaveLength(filmSlugs.length)
  for (const url of [...images, ...films, ...posters]) {
    expect(new URL(url).origin).toBe(origin)
    expect((await request.head(new URL(url).pathname)).status(), url).toBe(200)
  }
})

test.describe('server HTML', () => {
  test.use({ javaScriptEnabled: false })
  test('every page is linked, readable, canonical and has its own social preview', async ({
    page,
    request,
  }) => {
    const titles = new Set<string>()
    const descriptions = new Set<string>()
    const cards = new Set<string>()
    const links = new Set<string>()
    for (const route of routes) {
      expect((await page.goto(route))?.status(), route).toBe(200)
      await expect(page.locator('h1')).toBeVisible()
      const canonical = origin + route
      await expect(page.locator('link[rel=canonical]')).toHaveJSProperty('href', canonical)
      const ogUrl = await page.locator('meta[property="og:url"]').getAttribute('content')
      expect(new URL(ogUrl!).href).toBe(shareOrigin + route)
      await expect(page.locator('meta[name=robots]')).toHaveAttribute(
        'content',
        /max-image-preview:large/,
      )
      const title = await page.title()
      const description = await page.locator('meta[name=description]').getAttribute('content')
      const image = await page.locator('meta[property="og:image"]').getAttribute('content')
      const cardKey = route.slice(1).replaceAll('/', '-') || 'home'
      expect(new URL(image!).origin).toBe(shareOrigin)
      expect(new URL(image!).pathname).toBe('/social/' + cardKey + '.jpg')
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        'content',
        'summary_large_image',
      )
      await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
        'content',
        '1200',
      )
      await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute(
        'content',
        '630',
      )
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', image!)
      const preview = await request.get(new URL(image!).pathname)
      expect(await sharp(await preview.body()).metadata()).toMatchObject({
        width: 1200,
        height: 630,
        format: 'jpeg',
      })
      titles.add(title)
      descriptions.add(description!)
      cards.add(image!)
      const graph = JSON.parse(
        (await page.locator('script[type="application/ld+json"]').textContent())!,
      )['@graph']
      const node = graph.find((entry: { '@id': string }) => entry['@id'] === canonical + '#webpage')
      expect(node).toMatchObject({ url: canonical, name: title, description })
      if (route !== '/') expect(node.breadcrumb.itemListElement.at(-1).item).toBe(canonical)
      for (const path of await page
        .locator('a[href^="/"]')
        .evaluateAll((els) => els.map((el) => (el as HTMLAnchorElement).pathname)))
        links.add(path)
      const project = featured.find((p) => route === '/work/' + p.slug)
      if (project) {
        const originals = page.locator('.screen-links a')
        await expect(originals.first()).toBeVisible()
        await expect(originals).toHaveCount(project.editions.flatMap((e) => e.shots).length)
      }
      if (route.startsWith('/films/')) {
        await expect(page.locator('video[controls] source[src$="film.mp4"]')).toHaveCount(1)
        await expect(page.locator('#scenes li')).toHaveCount(3)
      }
    }
    for (const values of [titles, descriptions, cards]) expect(values.size).toBe(routes.length)
    expect(routes.filter((route) => !links.has(route))).toEqual([])
  })
  test('unknown pages are excluded from search and return 404', async ({ page }) => {
    for (const route of ['/work', '/expertise', '/films', '']) {
      expect((await page.goto(route + '/unknown-page'))?.status()).toBe(404)
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex')
      await expect(page.locator('link[rel=canonical]')).toHaveCount(0)
    }
  })
})

test('the film scene links seek from a cold start and return to the correct edition', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/films/rings-crm')
  await page.locator('#scenes button').last().click()
  const video = page.locator('video')
  await expect(video).toHaveJSProperty('paused', false)
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 3000 })
    .toBeGreaterThanOrEqual(7.19)
  await page.locator('.case-nav a').click()
  await expect(page.getByRole('button', { name: 'Gym CRM' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
