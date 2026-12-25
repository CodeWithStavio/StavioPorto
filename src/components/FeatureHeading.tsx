import Link from 'next/link'
import type { Project } from '@/constants'
import { Arrow } from './Shared'

export function FeatureHeading({ project, gym = false }: { project: Project; gym?: boolean }) {
  const href = '/work/' + project.slug + (gym ? '#gym-crm' : '')
  return (
    <div className="feature-heading">
      <Link className="project-preview" href={href} aria-label={project.title + ' — case study'}>
        <h3 id={'title-' + project.slug}>{project.title}</h3>
        <span className="read-case">
          Case study <Arrow dir="right" />
        </span>
      </Link>
      <Link
        className="demo-link"
        href={'/work/' + project.slug + (gym ? '#gym-crm-interface' : '#interface')}
        aria-label={gym ? 'Explore Rings report' : 'Try ' + project.title + ' demo'}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.55"
          aria-hidden="true"
        >
          {gym ? (
            <path d="M3 3v18h18M8 16v-6m5 6V4m5 12V8" />
          ) : (
            <path d="M12 2 21 7v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5" />
          )}
        </svg>
        {gym ? 'Explore report' : project.slug === 'rings' ? '3D demo' : 'Try demo'}
      </Link>
    </div>
  )
}
