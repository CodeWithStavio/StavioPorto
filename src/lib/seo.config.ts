import type { Metadata } from 'next'
import { expertise, featured, profile, projects, research, type Project } from '@/constants'
import { galleryOrder, screenBase } from './screen-assets'

// The apex domain redirects to www. Keep links, metadata and crawler files on the final host.
const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.stavio.dev')
if (['stavio.dev', 'www.stavio.dev'].includes(origin.hostname)) {
  origin.hostname = 'www.stavio.dev'
  origin.protocol = 'https:'
}
export const url = origin.origin
export const absolute = (path: string) => new URL(path, url).href

export interface PageInfo {
  path: string
  // Date of the last substantive edit to the page, independent of builds and project dates.
  revised?: string
  name: string
  title: string
  description: string
  type: 'WebPage' | 'CollectionPage' | 'ProfilePage' | 'ContactPage'
  parent?: PageInfo
  project?: Project
  items?: Project[]
}

export const home: PageInfo = {
  path: '/',
  revised: '2026-12-29',
  name: 'Stavio',
  type: 'WebPage',
  title: profile.name + ' — ' + profile.title + ' | Stavio',
  description:
    'Mustafa Alhassny (Stavio) is a tech lead and full-stack engineer. See his React Native apps, commerce integrations at Two Connect and applied AI research.',
  items: featured,
}
export const about: PageInfo = {
  path: '/about',
  revised: '2026-12-29',
  name: 'About',
  type: 'ProfilePage',
  title: 'About Mustafa Alhassny — Engineering experience | Stavio',
  description:
    'Mustafa Alhassny’s experience leading five developers at Brand in Mark, building Two Connect and shipping mobile apps. View his technical skills and résumé.',
}
export const work: PageInfo = {
  path: '/work',
  revised: '2026-12-29',
  name: 'Work',
  type: 'CollectionPage',
  title: 'Mobile, web and AI portfolio — Mustafa Alhassny',
  description:
    'Explore ' +
    projects.length +
    ' projects by Mustafa Alhassny, including Rings, Two Connect and Wave. See product screens, technical decisions and interactive demos.',
  items: projects,
}
export const lab: PageInfo = {
  path: '/lab',
  revised: '2026-12-29',
  name: 'Research',
  type: 'CollectionPage',
  title: 'Deepfake news and payment fraud research | Mustafa Alhassny',
  description:
    'How Wave checks speech and news claims separately, and how FUSE detects payment fraud. Research by Mustafa Alhassny at Arab International University.',
  items: research,
}
export const contact: PageInfo = {
  path: '/contact',
  name: 'Contact',
  type: 'ContactPage',
  title: 'Contact Mustafa Alhassny — Freelance work and roles | Stavio',
  description:
    'Email Mustafa Alhassny or reach him on WhatsApp about freelance mobile apps, full-stack engineering roles or AI and machine learning internships.',
}
export function projectPage(project: Project): PageInfo {
  return {
    path: '/work/' + project.slug,
    revised: project.revised,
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
    revised: topic.revised,
    name: topic.name,
    type: 'CollectionPage',
    parent: about,
    title: topic.title + ' | ' + profile.name,
    description: topic.text,
    items: topic.examples.map(({ slug }) => {
      const project = projects.find((p) => p.slug === slug)
      if (!project) throw new Error('Missing expertise project: ' + slug)
      return project
    }),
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
]

export function pageImages({ path, project }: PageInfo) {
  if (path === home.path) return [{ path: profile.portrait, caption: profile.name }]
  if (!project) return []
  const artwork = project.image
    ? [{ path: project.image, caption: project.imageAlt ?? project.title }]
    : []
  const screens =
    project.editions?.flatMap((edition) =>
      galleryOrder(edition).shots.map(([key, label]) => ({
        path: screenBase(edition, 'original') + key + '.webp',
        caption: project.title + ' ' + edition.name + ' — ' + label,
      })),
    ) ?? []
  return [...artwork, ...screens]
}

export function metadataFor(page: PageInfo): Metadata {
  const { title, description, path } = page
  const canonical = absolute(path)
  // A local preview can serve its own cards without moving the canonical URLs.
  const preview = process.env.VERCEL_ENV !== 'production' && process.env.SOCIAL_PREVIEW_ORIGIN
  const shareUrl = (path: string) => new URL(path, preview || url).href
  const social =
    path === '/'
      ? {
          title: profile.name + ' — ' + profile.title,
          description:
            'Explore the mobile apps, web platforms and AI projects I’ve built through interactive demos and case studies.',
        }
      : { title, description }
  const cardVersion = path === '/work' || path === '/work/head2toes' ? 5 : 4
  const image = {
    url: shareUrl(
      '/social/' + (path.slice(1).replaceAll('/', '-') || 'home') + '.jpg?v=' + cardVersion,
    ),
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
    robots: { 'max-image-preview': 'large', 'max-snippet': -1 },
    openGraph: {
      type: page.type === 'ProfilePage' ? 'profile' : 'website',
      siteName: 'Stavio',
      locale: 'en_US',
      url: shareUrl(path),
      ...social,
      images: [image],
    },
    twitter: { card: 'summary_large_image', ...social, images: [image] },
  }
}
