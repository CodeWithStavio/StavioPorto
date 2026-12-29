import Link from 'next/link'
import type { Project } from '@/constants'
import { Arrow } from './Shared'

export default function ProjectActions({
  project,
  featured = false,
}: {
  project: Project
  featured?: boolean
}) {
  const { title, slug } = project
  return (
    <div className="quick-links">
      <Link
        className="quick-demo"
        href={'/work/' + slug + '#interface'}
        aria-label={(featured ? 'Try demo — ' : '') + title + ' interactive demo'}
      >
        {featured ? 'Try demo' : 'Demo'} <Arrow />
      </Link>
    </div>
  )
}
