import { notFound } from 'next/navigation'
import Link from 'next/link'
import { films } from '@/lib/films'
import { filmPage, metadataFor } from '@/lib/seo.config'
import PageSchema from '@/components/PageSchema'
import { Arrow } from '@/components/Shared'
import Player from './Player'
import './watch.css'

type Props = { params: { slug: string } }
export const dynamicParams = false
export function generateStaticParams() {
  return films.map(({ slug }) => ({ slug }))
}
function getFilm(slug: string) {
  return films.find((f) => f.slug === slug) ?? notFound()
}
export function generateMetadata({ params }: Props) {
  return metadataFor(filmPage(getFilm(params.slug)))
}
export default function Watch({ params }: Props) {
  const film = getFilm(params.slug)
  const { name, project, edition, base, scenes } = film
  return (
    <article className="wrap watch">
      <PageSchema page={filmPage(film)} />
      <div className="case-nav">
        <Link
          className="back"
          href={'/work/' + project.slug + (film.slug === 'rings-crm' ? '#gym-crm' : '')}
        >
          <Arrow dir="left" /> {project.title} case study
        </Link>
        <span className="micro">Film · 12s</span>
      </div>
      <h1>
        {name}
        <i className="period" />
      </h1>
      <Player name={name} base={base} scenes={scenes} starts={film.starts} />
      <p>
        {edition.contribution}
        {edition.sample ? ' This film uses sample data.' : ''}
      </p>
    </article>
  )
}
