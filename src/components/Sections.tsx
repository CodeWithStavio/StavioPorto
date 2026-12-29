import ToolList from '@/components/ToolList'
import Image from 'next/image'
import Link from 'next/link'
import ProductArt from './ProductArt'
import ProjectBrowser from './spatial/ProjectBrowser'
import { experience, research, projects } from '@/constants'
import { Arrow } from './Shared'

export function Timeline() {
  const employers: { name: string; roles: typeof experience }[] = []
  for (const entry of experience) {
    const previous = employers[employers.length - 1]
    if (previous?.name === entry.name) previous.roles.push(entry)
    else employers.push({ name: entry.name, roles: [entry] })
  }

  return (
    <div className="timeline">
      {employers.map(({ name, roles }) => (
        <div className="timeline-employer" key={name + roles[0].dates}>
          <h3>{name}</h3>
          <div className={roles.length > 1 ? 'role-progression' : undefined}>
            {roles.map(({ dates, role, description, tools, projects: slugs }) => {
              const work = projects.filter((project) => slugs.includes(project.slug))
              return (
                <div className="timeline-role" key={dates + role}>
                  <details>
                    <summary aria-label={role + ' at ' + name + ', ' + dates}>
                      <span className="role-title">{role}</span>
                      <span className="micro">{dates}</span>
                      <b aria-hidden="true" />
                    </summary>
                    <ToolList tools={tools} />
                    <p>{description}</p>
                    <ProjectBrowser items={work} label="Preview this work" />
                  </details>
                  <div className="role-projects">
                    {work.map((project) => (
                      <Link key={project.slug} href={'/work/' + project.slug} prefetch={false}>
                        <Image
                          src={
                            project.slug === 'head2toes'
                              ? '/assets/head2toes/preview.webp'
                              : (project.image ?? '/scenes/' + project.slug + '.webp')
                          }
                          width={60}
                          height={40}
                          alt=""
                        />
                        {project.title}
                        <Arrow />
                      </Link>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
export function LabProjects() {
  const findings: Record<string, [string, string]> = {
    wave: [
      'Why two checks?',
      'A real person can repeat an outdated claim. In the demo, a museum director announces a Friday opening before the museum moves it to Sunday.',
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
          <article key={project.slug} data-visit-project={project.slug}>
            <Link className="list-item study-copy" href={'/work/' + project.slug}>
              <ProductArt project={project} />
              <span className="micro">
                {project.field} · {project.role.split(' · ')[1]}
              </span>
              <h2>
                {project.title} <Arrow dir="right" />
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
