import { expertise, profile, socials } from '@/constants'
import { absolute, about, home, pageImages, projectPage, type PageInfo } from '@/lib/seo.config'

const person = {
  '@type': 'Person',
  '@id': absolute('/#person'),
  name: profile.name,
  alternateName: [home.name, profile.github, profile.fullName],
  url: absolute(about.path),
  image: absolute(profile.portrait),
  mainEntityOfPage: { '@id': absolute(about.path) + '#webpage' },
  email: profile.email,
  jobTitle: profile.title,
  description: profile.bio,
  sameAs: socials.map((s) => s[1]),
  knowsAbout: [
    ...expertise.map((topic) => topic.name),
    'React Native',
    'Expo',
    'React',
    'NestJS',
    'PyTorch',
  ],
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
  const { path, name, title, description, items, project, parent } = page
  const url = absolute(path)
  const images = pageImages(page).map(({ path, caption }) => ({
    '@type': 'ImageObject',
    '@id': absolute(path) + '#image',
    contentUrl: absolute(path),
    url: absolute(path),
    caption,
  }))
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
  const mainEntity = project
    ? {
        '@type': 'CreativeWork',
        '@id': url + '#case-study',
        name: name + ' — ' + project.subject,
        description,
        url,
        author,
        mainEntityOfPage: { '@id': url + '#webpage' },
        about: { '@type': 'Thing', name, description: project.subject },
        keywords: project.tools,
        inLanguage: 'en',
        image: images,
      }
    : items
      ? {
          '@type': 'ItemList',
          name: path === home.path ? 'Selected work' : name,
          numberOfItems: items.length,
          itemListElement: items.map((p, i) => {
            const caseUrl = absolute(projectPage(p).path)
            return {
              '@type': 'ListItem',
              position: i + 1,
              name: p.title,
              url: caseUrl,
              item: { '@id': caseUrl + '#case-study' },
            }
          }),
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
        dateModified: page.revised,
        inLanguage: 'en',
        isPartOf: { '@id': site['@id'] },
        author,
        breadcrumb,
        primaryImageOfPage: images[0],
        about: path === home.path ? author : undefined,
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
