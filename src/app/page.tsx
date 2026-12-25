import PageSchema from '@/components/PageSchema'
import { metadataFor, home } from '@/lib/seo.config'
import Link from 'next/link'
import Hero from '@/components/Hero'
import WorkJump from '@/components/WorkJump'
import Gallery from '@/components/Gallery'
import { Arrow } from '@/components/Shared'
import FilmPreview from '@/components/FilmPreview'
import { FeatureHeading } from '@/components/FeatureHeading'
import { featured, illustrated, projects } from '@/constants'

export const metadata = metadataFor(home)

export default function Home() {
  return (
    <>
      <PageSchema page={home} />
      <div className="wrap home">
        <Hero />
        <section id="selected" aria-labelledby="selected-title">
          <div className="work-heading">
            <div className="work-picker">
              <h2 id="selected-title">Selected work</h2>
              <WorkJump />
            </div>
            <Link href="/work">
              All {projects.length} projects <Arrow dir="right" />
            </Link>
          </div>
          {featured.map((project) => (
            <Gallery key={project.slug} project={project} compact />
          ))}
          {illustrated.map((project) => (
            <article
              id={project.slug}
              key={project.slug}
              className="feature"
              aria-labelledby={'title-' + project.slug}
            >
              <FeatureHeading project={project} />
              <FilmPreview title={project.title} folder={project.slug} deferPoster />
              <div className="feature-info">
                <p>{project.summary}</p>
              </div>
            </article>
          ))}
          <Link className="more-work" href="/work">
            Browse all projects <Arrow dir="right" />
          </Link>
        </section>
      </div>
    </>
  )
}
