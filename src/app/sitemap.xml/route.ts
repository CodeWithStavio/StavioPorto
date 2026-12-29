import { absolute, pages, pageImages } from '@/lib/seo.config'

export const dynamic = 'force-static'

const escapeXml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const location = (path: string) => escapeXml(absolute(path))

// The installed Next.js sitemap serializer only supports pages and language alternates.
export function GET() {
  const entries = pages.map((page) => {
    const images = pageImages(page)
    return `<url>
      <loc>${location(page.path)}</loc>
      ${page.revised ? `<lastmod>${page.revised}</lastmod>` : ''}
      ${images.map((image) => `<image:image><image:loc>${location(image.path)}</image:loc></image:image>`).join('\n')}
    </url>`
  })
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  ${entries.join('\n')}
</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
