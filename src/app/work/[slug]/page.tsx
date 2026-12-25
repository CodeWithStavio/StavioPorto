import { notFound } from 'next/navigation'
import Link from 'next/link'
import FilmPreview from '@/components/FilmPreview'
import { expertise, featured, projects } from '@/constants'
import Walkthrough from '@/components/Walkthrough'
import Gallery from '@/components/Gallery'
import { CaseLinks } from '@/components/RingsEdition'
import { Arrow, Label } from '@/components/Shared'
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
  const gallery = featured.find((p) => p.slug === slug)
  const next = projects[(index + 1) % projects.length]
  const topic = expertise.find((e) => e.work.includes(slug))
  return (
    <article className="wrap">
      <PageSchema page={projectPage(project)} />
      <div className="case-nav">
        <Link href="/work" className="back">
          <Arrow dir="left" /> All projects
        </Link>
        <CaseLinks rings={slug === 'rings'} />
      </div>
      {gallery ? (
        <Gallery project={gallery} />
      ) : (
        <section className="gallery case illustrated-case">
          <div className="showcase">
            <div className="show-info story">
              <span className="micro">
                {project.field} · {project.role}
              </span>
              <h1 className={'title title-' + slug}>{project.title}</h1>
              <p>{project.summary}</p>
            </div>
            <FilmPreview title={project.title} folder={project.slug} />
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
      {!gallery && <Walkthrough item={project} />}
      {slug === 'rings' && <div id="gym-crm-notes" />}
      <div className="block essay" id="notes">
        <aside>
          <Label code={gallery ? '01' : '02'}>My role</Label>
          <p>{project.role}</p>
          <ul>
            {project.tools.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
          <div className="case-resources">
            {project.editions?.map((edition) => (
              <Link key={edition.folder} className="line" href={'/films/' + edition.folder}>
                {project.editions?.length === 1 ? 'Watch film' : edition.name + ' film'}{' '}
                <Arrow dir="right" />
              </Link>
            ))}
            {topic && (
              <Link className="line" href={'/expertise/' + topic.slug}>
                {topic.name} <Arrow dir="right" />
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
          {gallery && <h2>{project.summary}</h2>}
          {project.story.map(([heading, text]) => (
            <section key={heading}>
              <h3>{heading}</h3>
              <p>{text}</p>
            </section>
          ))}
        </div>
      </div>
      {slug === 'rings' && <div id="gym-crm-interface" />}
      {gallery && <Walkthrough item={gallery} />}
      <div className="block next">
        <Label code="→">Next project</Label>
        <h2>
          <Link href={'/work/' + next.slug}>
            {next.title} <Arrow dir="right" />
          </Link>
        </h2>
      </div>
    </article>
  )
}
