import type { Metadata } from 'next'
import { films, type Film } from './films'
import { expertise, profile, projects, research, type Project } from '@/constants'

// The apex domain redirects to www. Keep links, metadata and crawler files on the final host.
const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.stavio.dev')
if (origin.hostname === 'stavio.dev') origin.hostname = 'www.stavio.dev'
export const url = origin.origin
export const absolute = (path: string) => new URL(path, url).href

export interface PageInfo {
  path: string
  name: string
  title: string
  description: string
  type: 'WebPage' | 'CollectionPage' | 'ProfilePage' | 'ContactPage'
  parent?: PageInfo
  film?: Film
  project?: Project
  items?: Project[]
}

export const home: PageInfo = {
  path: '/',
  name: 'Stavio',
  type: 'WebPage',
  title: profile.name + ' — ' + profile.title + ' | Stavio',
  description:
    'Mustafa Alhassny (Stavio) leads five developers at Brand in Mark. Explore his React Native apps, full-stack systems and applied AI research.',
  items: projects,
}
export const about: PageInfo = {
  path: '/about',
  name: 'About',
  type: 'ProfilePage',
  title: 'About Mustafa Alhassny — Engineering experience | Stavio',
  description:
    'Meet Mustafa Alhassny, tech lead at Brand in Mark. Follow his work in mobile and web engineering, team leadership and AI at Arab International University.',
}
export const work: PageInfo = {
  path: '/work',
  name: 'Work',
  type: 'CollectionPage',
  title: 'Mobile, web and AI projects — Mustafa Alhassny',
  description:
    'Explore ' +
    projects.length +
    ' projects by Mustafa Alhassny, including Rings, Two Connect and Wave. See product screens, technical decisions and interactive demos.',
  items: projects,
}
export const lab: PageInfo = {
  path: '/lab',
  name: 'Research',
  type: 'CollectionPage',
  title: 'Wave and FUSE — Applied AI research | Mustafa Alhassny',
  description:
    'Explore Mustafa Alhassny’s university projects on synthetic speech, multilingual news classification and fraud detection in mobile payments.',
  items: research,
}
export const contact: PageInfo = {
  path: '/contact',
  name: 'Contact',
  type: 'ContactPage',
  title: 'Contact Mustafa Alhassny — Projects and roles | Stavio',
  description:
    'Contact Mustafa Alhassny about freelance projects, full-stack engineering roles or AI and machine learning internships. Find his email, LinkedIn and résumé.',
}
export function projectPage(project: Project): PageInfo {
  return {
    path: '/work/' + project.slug,
    name: project.title,
    type: 'WebPage',
    parent: work,
    project,
    title: project.title + ' — ' + project.subject + ' | ' + profile.name,
    description: project.summary,
  }
}
export function expertisePage(topic: (typeof expertise)[number]): PageInfo & { items: Project[] } {
  return {
    path: '/expertise/' + topic.slug,
    name: topic.name,
    type: 'CollectionPage',
    parent: about,
    title: topic.name + ' projects — ' + profile.name,
    description: topic.text,
    items: projects.filter((p) => topic.work.includes(p.slug)),
  }
}

export function filmPage(film: Film): PageInfo {
  return {
    path: '/films/' + film.slug,
    name: film.name,
    type: 'WebPage',
    parent: projectPage(film.project),
    film,
    title: film.name + ' walkthrough | Stavio',
    description: 'Watch the ' + film.name + ' walkthrough. ' + film.scenes[0],
  }
}
export const pages = [
  home,
  about,
  work,
  lab,
  contact,
  ...projects.map(projectPage),
  ...expertise.map(expertisePage),
  ...films.map(filmPage),
]

export function projectImages(project: Project) {
  const artwork = project.image
    ? [{ path: project.image, caption: project.title + ' artwork' }]
    : []
  const screens =
    project.editions?.flatMap((edition) =>
      edition.shots.map(([key, label]) => ({
        path: '/assets/' + edition.folder + '/screens/' + key + '.webp',
        caption: project.title + ' ' + edition.name + ' — ' + label,
      })),
    ) ?? []
  return [...artwork, ...screens]
}

export function metadataFor(page: PageInfo): Metadata {
  const { title, description, path } = page
  const canonical = absolute(path)
  // A local preview can serve its own cards without moving the canonical URLs.
  const shareUrl = (path: string) => new URL(path, process.env.SOCIAL_PREVIEW_ORIGIN || url).href
  const social =
    path === '/'
      ? {
          title: profile.name + ' — ' + profile.title,
          description:
            'Explore the mobile apps, web platforms and AI projects I’ve built through interactive demos and short films.',
        }
      : { title, description }
  const image = {
    url: shareUrl('/social/' + (path.slice(1).replaceAll('/', '-') || 'home') + '.jpg?v=2'),
    width: 1200,
    height: 630,
    type: 'image/jpeg',
    alt: social.title,
  }
  return {
    title,
    description,
    alternates: { canonical },
    authors: [{ name: profile.name, url: absolute(about.path) }],
    creator: profile.name,
    robots: { 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    openGraph: {
      ...(page.film
        ? {
            type: 'video.other',
            videos: [
              {
                url: shareUrl(page.film.base + 'film.mp4'),
                type: 'video/mp4',
                width: 1920,
                height: 1080,
              },
            ],
          }
        : { type: page.type === 'ProfilePage' ? 'profile' : 'website' }),
      siteName: 'Stavio',
      locale: 'en_US',
      url: shareUrl(path),
      ...social,
      images: [image],
    },
    twitter: { card: 'summary_large_image', ...social, images: [image] },
  }
}
