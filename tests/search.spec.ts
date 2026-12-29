import { expect, test } from '@playwright/test'
import { loadEnvConfig } from '@next/env'
import sharp from 'sharp'
import { expertise, featured, illustrated, profile, projects, research } from '../src/constants'

test.use({ javaScriptEnabled: false })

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
]
const origin = 'https://www.stavio.dev'
const { combinedEnv } = loadEnvConfig(process.cwd())
const shareOrigin =
  process.env.SEO_CHECK_ORIGIN || process.env.VERCEL_ENV === 'production'
    ? origin
    : new URL(combinedEnv.SOCIAL_PREVIEW_ORIGIN || origin).origin

test('the public host serves the portfolio and crawler files without maintenance or login', async ({
  request,
}) => {
  for (const [path, type] of [
    ['/', 'text/html'],
    ['/robots.txt', 'text/plain'],
    ['/sitemap.xml', 'application/xml'],
    ['/llms.txt', 'text/plain'],
  ]) {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status(), path + ' must be public and return HTTP 200').toBe(200)
    expect(response.headers()['content-type'], path).toContain(type)
    if (path === '/') expect(await response.text()).toContain(profile.name)
  }
})

test('the Search Console verification file stays public on the canonical host', async ({ request }) => {
  const file = 'google001cdb2211b4945a.html'
  const response = await request.get('/' + file, { maxRedirects: 0 })
  expect(response.status()).toBe(200)
  expect((await response.text()).trim()).toBe('google-site-verification: ' + file)
})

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
  const { urls, images, films, posters, revisions } = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, 'application/xml')
    const values = (tag: string) =>
      Array.from(doc.getElementsByTagName(tag), (el) => el.textContent!)
    return {
      urls: values('loc'),
      images: values('image:loc'),
      films: values('video:content_loc'),
      posters: values('video:thumbnail_loc'),
      revisions: Array.from(doc.getElementsByTagName('url'), (entry) => [
        entry.querySelector('loc')!.textContent!,
        entry.querySelector('lastmod')?.textContent,
      ]),
    }
  }, xml)
  expect(urls.sort()).toEqual(routes.map((p) => origin + p).sort())
  for (const url of urls) expect(index).toContain('](' + url + ')')
  expect(images.sort()).toEqual(
    [
      origin + profile.portrait,
      ...illustrated.map((p) => origin + p.image),
      ...editions.flatMap((e) =>
        e.shots.map(([key]) => origin + '/assets/' + e.folder + '/screens/' + key + '.webp'),
      ),
    ].sort(),
  )
  for (const [url, date] of revisions) {
    if (!date) continue
    expect(date, url).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(new Date(date).toISOString().slice(0, 10), url).toBe(date)
    expect(Date.parse(date), url).toBeLessThanOrEqual(Date.now())
  }
  expect(films).toHaveLength(0)
  expect(posters).toHaveLength(0)
  for (const url of [...images, ...films, ...posters]) {
    expect(new URL(url).origin).toBe(origin)
    const response = await request.head(new URL(url).pathname, { maxRedirects: 0 })
    expect(response.status(), url).toBe(200)
    expect(response.headers()['content-type'], url).toMatch(/^image\//)
  }
})

test.describe('server HTML', () => {
  test('every page is linked, readable, canonical and has its own social preview', async ({
    page,
    request,
  }) => {
    const titles = new Set<string>()
    const descriptions = new Set<string>()
    const cards = new Set<string>()
    const links = new Map<string, string[]>()
    for (const route of routes) {
      const response = await page.goto(route)
      expect(response?.status(), route).toBe(200)
      expect(response?.request().redirectedFrom(), route).toBeNull()
      expect(response?.headers()['x-robots-tag'] || '', route).not.toMatch(
        /noindex|none|nosnippet/i,
      )
      await expect(page.locator('h1')).toBeVisible()
      await expect(
        page.locator('meta[name=robots],meta[name=googlebot],meta[name=bingbot]'),
      ).not.toHaveAttribute('content', /noindex|nofollow|none|nosnippet/i)
      const canonical = origin + route
      await expect(page.locator('link[rel=canonical]')).toHaveJSProperty('href', canonical)
      const ogUrl = await page.locator('meta[property="og:url"]').getAttribute('content')
      expect(new URL(ogUrl!).href).toBe(shareOrigin + route)
      await expect(page.locator('meta[name=robots]')).toHaveAttribute(
        'content',
        /max-image-preview:large/,
      )
      const title = await page.title()
      expect(title).toContain(profile.name)
      const description = await page.locator('meta[name=description]').getAttribute('content')
      const image = await page.locator('meta[property="og:image"]').getAttribute('content')
      const cardKey = route.slice(1).replaceAll('/', '-') || 'home'
      if (route === '/work/wave') {
        await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
          'content',
          /Wave.*deepfake news detector/i,
        )
      }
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
      const person = graph.find((entry: { '@type': string }) => entry['@type'] === 'Person')
      expect(person).toMatchObject({
        name: profile.name,
        alternateName: expect.arrayContaining(['Stavio', profile.fullName, profile.github]),
        sameAs: expect.arrayContaining(['https://github.com/' + profile.github]),
        image: origin + profile.portrait,
        url: origin + '/about',
      })
      expect(node.author['@id']).toBe(person['@id'])
      if (route === '/about') {
        expect(node['@type']).toBe('ProfilePage')
        expect(node.mainEntity['@id']).toBe(person['@id'])
        await expect(page.locator('.profile-intro')).toContainText(profile.fullName)
        await expect(page.locator('.profile-intro a[rel~="me"]')).toHaveAttribute(
          'href', 'https://github.com/' + profile.github,
        )
      }
      if (route === '/') {
        expect(node.primaryImageOfPage.contentUrl).toBe(person.image)
        await expect(page.locator('link[rel=preload][as=image][href*="rings"]')).toHaveCount(0)
      }
      const topic = expertise.find((e) => route === '/expertise/' + e.slug)
      if (topic) {
        const note = page.locator('#engineering-note')
        await expect(note.locator('h2')).toHaveText(topic.note.title)
        await expect(note.locator('a[rel="author"]')).toHaveAttribute('href', '/about')
        await expect(note.locator('dt')).toHaveCount(topic.note.steps.length)
      }
      const relatedTopic = expertise.find((e) => route === '/work/' + e.note.project)
      if (relatedTopic) {
        const href = '/expertise/' + relatedTopic.slug + '#engineering-note'
        await expect(page.locator('main a[href="' + href + '"]')).toBeVisible()
      }
      const expected =
        route === '/'
          ? featured
          : route === '/work'
            ? projects
            : route === '/lab'
              ? research
              : topic?.examples
      if (expected) {
        const list = node.mainEntity
        expect(list.numberOfItems).toBe(expected.length)
        expect(list.itemListElement.map((item: { url: string }) => item.url)).toEqual(
          expected.map((p) => origin + '/work/' + p.slug),
        )
        for (const p of expected)
          await expect(page.locator('main a[href="/work/' + p.slug + '"]').first()).toBeVisible()
      }
      if (route.startsWith('/work/')) {
        expect(node.mainEntity.author).toEqual(node.author)
        expect(node.mainEntity.mainEntityOfPage['@id']).toBe(node['@id'])
        expect(node.primaryImageOfPage.contentUrl).toBe(node.mainEntity.image[0].contentUrl)
        expect(node.primaryImageOfPage.caption).toContain(
          (await page.locator('h1').innerText()).trim(),
        )
      }
      if (route !== '/') expect(node.breadcrumb.itemListElement.at(-1).item).toBe(canonical)
      links.set(
        route,
        await page
          .locator('a[href^="/"]')
          .evaluateAll((els) => els.map((el) => (el as HTMLAnchorElement).pathname)),
      )
      const project = featured.find((p) => route === '/work/' + p.slug)
      if (project) {
        const originals = page.locator('.screen-links li a')
        await expect(originals.first()).toBeVisible()
        await expect(originals).toHaveCount(project.editions.flatMap((e) => e.shots).length)
      }
      await expect(
        page.locator('video, a[href^="/films/"],meta[property^="og:video"]'),
      ).toHaveCount(0)
    }
    for (const values of [titles, descriptions, cards]) expect(values.size).toBe(routes.length)
    // Crawl from home rather than counting inbound links from other orphan pages.
    const pending = ['/']
    const reachable = new Set(pending)
    while (pending.length) {
      const path = pending.shift()!
      for (const href of links.get(path) ?? []) {
        if (href === '/resume.pdf' || href.startsWith('/assets/') || reachable.has(href)) continue
        expect(routes, path + ' links to ' + href).toContain(href)
        reachable.add(href)
        pending.push(href)
      }
    }
    expect(routes.filter((route) => !reachable.has(route))).toEqual([])
  })
  test('unknown pages are excluded from search and return 404', async ({ page }) => {
    for (const route of ['/work', '/expertise', '/films', '']) {
      expect((await page.goto(route + '/unknown-page'))?.status()).toBe(404)
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex')
      await expect(page.locator('link[rel=canonical]')).toHaveCount(0)
    }
  })
})

test('legacy film links retain the original project and edition', async ({ page }) => {
  for (const slug of filmSlugs) {
    await page.goto('/films/' + slug)
    await expect(page).toHaveURL('/work/' + (slug === 'rings-crm' ? 'rings#gym-crm' : slug))
    await expect(page.locator('video')).toHaveCount(0)
  }
})
