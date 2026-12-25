import { absolute, pages, projectImages } from '@/lib/seo.config'

export const dynamic = 'force-static'

const escapeXml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const location = (path: string) => escapeXml(absolute(path))

// The installed Next.js sitemap serializer only supports pages and language alternates.
export function GET() {
  const entries = pages.map(({ path, project, film, name, description }) => {
    const images = project ? projectImages(project) : []
    return `<url>
      <loc>${location(path)}</loc>
      ${images.map((image) => `<image:image><image:loc>${location(image.path)}</image:loc></image:image>`).join('\n')}
      ${
        film
          ? `<video:video>
        <video:thumbnail_loc>${location(film.base + 'still.webp')}</video:thumbnail_loc>
        <video:title>${escapeXml(name)}</video:title>
        <video:description>${escapeXml(description)}</video:description>
        <video:content_loc>${location(film.base + 'film.mp4')}</video:content_loc>
        <video:duration>12</video:duration>
      </video:video>`
          : ''
      }
    </url>`
  })
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
  xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
  ${entries.join('\n')}
</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
