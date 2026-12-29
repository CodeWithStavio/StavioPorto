import './case-study.css'
import ToolList from '@/components/ToolList'
import ProductArt from '@/components/ProductArt'
import { projectPalette } from '@/lib/project-colors'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { expertise, featured, projects } from '@/constants'
import Walkthrough from '@/components/Walkthrough'
import Gallery from '@/components/Gallery'
import { CaseLinks } from '@/components/RingsEdition'
import { Arrow } from '@/components/Shared'
import PageSchema from '@/components/PageSchema'
import { metadataFor, projectPage } from '@/lib/seo.config'
type Props = { params: { slug: string } }
export const dynamicParams = false
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}
export function generateMetadata({ params: { slug } }: Props) {
  const p = projects.find((p) => p.slug === slug)
  if (!p) notFound()
  return metadataFor(projectPage(p))
}
export default function ProjectPage({ params: { slug } }: Props) {
  const index = projects.findIndex((p) => p.slug === slug)
  const project = projects[index]
  if (!project) notFound()
  const [role, dates] = project.role.split(' · ')
  const gallery = featured.find((p) => p.slug === slug)
  const guided = slug === 'rings' || slug === 'ee-institution' || slug === 'two-connect'
  const next = projects[(index + 1) % projects.length]
  const topic = expertise.find((e) => e.examples.some((example) => example.slug === slug))
  return (
    <article
      className="wrap case-file"
      id="overview"
      data-guided={guided || undefined}
      style={projectPalette(slug) as React.CSSProperties}
    >
      {slug === 'rings' && (
        <div id="gym-crm">
          <div id="gym-crm-overview" tabIndex={-1} />
        </div>
      )}
      <PageSchema page={projectPage(project)} />
      <div className="case-nav">
        <Link href="/work" className="back">
          <Arrow dir="left" /> All projects
        </Link>
        <CaseLinks rings={slug === 'rings'} screens={!!gallery} />
      </div>
      {!guided && (
        <header className="case-mast">
          <div>
            <span className="micro">
              Project {String(index + 1).padStart(2, '0')} / {projects.length}
            </span>
            <h1>{project.title}</h1>
          </div>
          <p>{project.subject}</p>
        </header>
      )}
      {gallery ? (
        <Gallery project={gallery} guided={guided}>
          {guided && (
            <>
              {slug === 'rings' && <div id="gym-crm-interface" />}
              <Walkthrough item={project} />
            </>
          )}
        </Gallery>
      ) : (
        <section className="gallery case illustrated-case">
          <div className="showcase">
            <div className="show-info story">
              <span className="micro">
                {project.field} · {project.role}
              </span>

              <p>{project.summary}</p>
            </div>
            <ProductArt project={project} alt={project.imageAlt} priority />
          </div>
        </section>
      )}
      {gallery && (
        <noscript>
          {gallery.editions.map((edition) => (
            <section key={edition.folder} className="screen-links">
              <h2>{gallery.title + ' · ' + edition.name}</h2>
              <p>{edition.description}</p>
              <ul>
                {edition.shots.map(([key, label]) => (
                  <li key={key}>
                    <a href={'/assets/' + edition.folder + '/screens/' + key + '.webp'}>{label}</a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </noscript>
      )}
      {!guided && <Walkthrough item={project} />}
      {slug === 'rings' && <div id="gym-crm-notes" />}
      <div className="block essay" id="notes">
        <aside aria-label="My role">
          <h2 className="role-title">{role}</h2>
          {dates && <span className="role-dates">{dates}</span>}
          <ToolList tools={project.tools} />
          <div className="case-resources">
            {topic && (
              <Link className="line" href={'/expertise/' + topic.slug}>
                {topic.name} <Arrow dir="right" />
              </Link>
            )}
            {topic?.note.project === slug && (
              <Link className="line" href={'/expertise/' + topic.slug + '#engineering-note'}>
                Read engineering note <Arrow dir="right" />
              </Link>
            )}
            {project.links?.map(([name, href]) => (
              <a target="_blank" rel="noreferrer" className="line" key={href} href={href}>
                {name} <Arrow />
              </a>
            ))}
          </div>
        </aside>
        <div>
          <h2>What I built</h2>
          {project.story.map(([heading, text]) => (
            <section key={heading}>
              <h3>{heading}</h3>
              <p>{text}</p>
            </section>
          ))}
        </div>
      </div>

      <div className="block next">
        <Link href={'/work/' + next.slug}>
          <ProductArt project={next} />
          <div>
            <span className="micro">Next project</span>
            <h2>{next.title}</h2>
            <p>{next.subject}</p>
          </div>
          <Arrow dir="right" />
        </Link>
      </div>
    </article>
  )
}
