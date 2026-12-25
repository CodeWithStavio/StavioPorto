import Link from 'next/link'
import ProjectBrowser from './spatial/ProjectBrowser'
import { experience, profile, research, projects } from '@/constants'
import { Arrow } from './Shared'
const roleProjects: Record<string, string[]> = {
  'Sep 2026 – Present': ['two-connect'],
  'Jun 2026 – Present': ['ee-institution'],
  'Jan 2026 – Present': ['rings', 'head2toes'],
  'Jun – Dec 2025': ['offerly'],
  'Feb 2023 – Jun 2025': ['acelounge'],
}
export function Timeline({ short = false }: { short?: boolean }) {
  return (
    <div className="timeline">
      {experience.slice(0, short ? 3 : experience.length).map(([time, name, role, desc], i) => (
        <details key={time} open={!short && i === 2}>
          <summary>
            <span className="micro">{time}</span>
            <span>{name}</span>
            <span>{role}</span>
            <b aria-hidden="true" />
          </summary>
          <p>{desc}</p>
          <ProjectBrowser
            items={projects.filter((p) => roleProjects[time]?.includes(p.slug))}
            label="Preview this work"
          />
        </details>
      ))}
    </div>
  )
}
export function LabProjects() {
  const findings: Record<string, [string, string]> = {
    wave: [
      'Limitation',
      'A genuine voice can still make a misleading claim. Wave assesses the voice and the claim separately, using earlier reports as context for the claim.',
    ],
    fuse: [
      'Project evaluation',
      'The model detected 64% of fraudulent transactions. Of the transactions it flagged, 62% were fraudulent.',
    ],
  }

  return (
    <div className="studies">
      {research.map((project) => {
        const [label, finding] = findings[project.slug]
        return (
          <article key={project.slug}>
            <Link className="list-item study-copy" href={'/work/' + project.slug}>
              <span className="micro">{project.field} · {project.role.split(' · ')[1]}</span>
              <h2>
                {project.title} <Arrow />
              </h2>
            </Link>
            <p className="study-summary">{project.summary}</p>
            <div className="study-finding">
              <h3>{label}</h3>
              <p>{finding}</p>
            </div>
          </article>
        )
      })}
    </div>
  )
}
export function Invitation() {
  return (
    <section className="block invite">
      <div>
        <h2>
          <Link href="/contact">
            Get in touch <Arrow />
          </Link>
        </h2>
        <p>{profile.opportunities}</p>
      </div>
    </section>
  )
}
