import { notFound } from 'next/navigation'
import Link from 'next/link'
import { expertise } from '@/constants'
import { Arrow, PageIntro } from '@/components/Shared'
import ProjectBrowser from '@/components/spatial/ProjectBrowser'
import PageSchema from '@/components/PageSchema'
import { metadataFor, expertisePage } from '@/lib/seo.config'
import '../../secondary-pages.css'

type Props = { params: { slug: string } }
export const dynamicParams = false
export function generateStaticParams() {
  return expertise.map(({ slug }) => ({ slug }))
}
function topic(slug: string) {
  return expertise.find((e) => e.slug === slug) || notFound()
}
export function generateMetadata({ params: { slug } }: Props) {
  const e = topic(slug)
  return metadataFor(expertisePage(e))
}
export default function Expertise({ params: { slug } }: Props) {
  const e = topic(slug)
  const page = expertisePage(e)
  return (
    <div className="wrap expertise-page">
      <PageSchema page={page} />
      <Link className="line secondary-return" href="/about">
        <Arrow dir="left" /> Back to about
      </Link>
      <PageIntro label="Expertise" title={e.name}>
        {e.text}
      </PageIntro>
      <section aria-label="Selected projects">
        <ProjectBrowser items={page.items} />
        <div className="expertise-examples">
          {page.items.map((project, index) => (
            <article key={project.slug}>
              <h2>
                <Link href={'/work/' + project.slug}>
                  {project.title} <Arrow dir="right" />
                </Link>
              </h2>
              <p>{e.examples[index].detail}</p>
            </article>
          ))}
        </div>
        {e.slug === 'ai-machine-learning' && (
          <Link className="line expertise-research" href="/lab">
            Explore research findings <Arrow dir="right" />
          </Link>
        )}
      </section>
    </div>
  )
}
