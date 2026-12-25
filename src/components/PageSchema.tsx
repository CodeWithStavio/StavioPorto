import { expertise, profile, socials } from '@/constants'
import { absolute, home, projectImages, projectPage, type PageInfo } from '@/lib/seo.config'

const person = {
  '@type': 'Person',
  '@id': absolute('/#person'),
  name: profile.name,
  alternateName: 'Stavio',
  url: absolute('/about'),
  email: profile.email,
  jobTitle: profile.title,
  description: profile.bio,
  worksFor: { '@type': 'Organization', name: 'Brand in Mark Agency' },
  sameAs: socials.map((s) => s[1]),
  knowsAbout: expertise.map((topic) => topic.name),
  knowsLanguage: ['Arabic', 'English'],
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Arab International University' },
}
const author = { '@id': person['@id'] }
const site = {
  '@type': 'WebSite',
  '@id': absolute('/#website'),
  url: absolute('/'),
  name: home.name,
  alternateName: profile.name,
  inLanguage: 'en',
  publisher: author,
}

export default function PageSchema({ page }: { page: PageInfo }) {
  const { path, name, title, description, items, project, parent, film } = page
  const url = absolute(path)
  const breadcrumb =
    path === '/'
      ? undefined
      : {
          '@type': 'BreadcrumbList',
          itemListElement: [
            home,
            ...(parent?.parent ? [parent.parent] : []),
            ...(parent ? [parent] : []),
            page,
          ].map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: p.name,
            item: absolute(p.path),
          })),
        }
  // Only include publication metadata after the films are actually published.
  const release = process.env.FILMS_PUBLISHED_AT
  const published =
    release && Number.isFinite(Date.parse(release)) && Date.parse(release) <= Date.now()
      ? new Date(release).toISOString()
      : undefined
  const mainEntity = film
    ? {
        '@type': published ? 'VideoObject' : 'MediaObject',
        '@id': url + '#film',
        name,
        description,
        author,
        url,
        thumbnailUrl: absolute(film.base + 'still.webp'),
        contentUrl: absolute(film.base + 'film.mp4'),
        encodingFormat: 'video/mp4',
        duration: 'PT12S',
        uploadDate: published,
        isPartOf: { '@id': absolute(parent!.path) + '#case-study' },
      }
    : project
      ? {
          '@type': 'CreativeWork',
          '@id': url + '#case-study',
          name,
          description,
          url,
          author,
          about: { '@type': 'Thing', name: project.field },
          keywords: project.tools,
          inLanguage: 'en',
          image: projectImages(project).map(({ path, caption }) => ({
            '@type': 'ImageObject',
            contentUrl: absolute(path),
            caption,
          })),
        }
      : items
        ? {
            '@type': 'ItemList',
            numberOfItems: items.length,
            itemListElement: items.map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: p.title,
              url: absolute(projectPage(p).path),
            })),
          }
        : author
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      site,
      person,
      {
        '@type': page.type,
        '@id': url + '#webpage',
        url,
        name: title,
        description,
        inLanguage: 'en',
        isPartOf: { '@id': site['@id'] },
        author,
        breadcrumb,
        mainEntity,
      },
    ],
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }}
    />
  )
}
