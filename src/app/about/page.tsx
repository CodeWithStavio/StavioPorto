import PageSchema from '@/components/PageSchema'
import { metadataFor, about } from '@/lib/seo.config'
import Link from 'next/link'
import { expertise, profile } from '@/constants'
import { Arrow, Label, Kicker } from '@/components/Shared'
import { Invitation, Timeline } from '@/components/Sections'

export const metadata = metadataFor(about)

export default function About() {
  return (
    <div className="wrap about">
      <PageSchema page={about} />
      <header className="profile-intro">
        <div>
          <Kicker>{profile.title}</Kicker>
          <h1>
            Mustafa <br />
            Alhassny
            <i className="period" />
          </h1>
        </div>
        <div>
          <p>{profile.bio}</p>
          <p>
            I work in Arabic and English. Alongside my tech lead role at the agency, I work as a
            full-stack developer on{' '}
            <Link href="/work/two-connect">Two Connect</Link> and{' '}
            <Link href="/work/ee-institution">EE-Institution</Link>.
          </p>
          <div className="actions">
            <a href="/resume.pdf" className="line" download="Mustafa-Alhassny.pdf">
              Download résumé <Arrow dir="down" />
            </a>
            <Link href="/contact" className="line">
              Contact <Arrow />
            </Link>
          </div>
        </div>
      </header>
      <section className="block">
        <Label code="01">Experience</Label>
        <Timeline />
      </section>
      <section className="block">
        <Label code="02">Engineering practice</Label>
        <div className="split">
          <h2>
            How I lead
            <i className="period" />
          </h2>
          <div>
            <p>
              I start with the decision someone needs to make. On{' '}
              <Link href="/work/two-connect#interface">Two Connect</Link>, an operator needs to know
              why an invoice failed and whether it’s safe to retry. That question shapes both the
              screen and the API.
            </p>
            <p>
              Before release, my team agrees on the interface, the API contract and the checks
              that need to pass.
            </p>
          </div>
        </div>
        <div className="project-list">
          {expertise.map((e) => (
            <Link className="list-item" key={e.slug} href={'/expertise/' + e.slug}>
              <span>{e.name}</span>
              <span>{e.work.length} projects</span>
              <Arrow />
            </Link>
          ))}
        </div>
      </section>
      <section className="block">
        <Label code="03">Education</Label>
        <div className="split">
          <h2>Arab International University</h2>
          <div>
            <p>
              I graduated in Damascus in June 2025 with a bachelor’s degree in Informatics
              Technology Engineering, specializing in artificial intelligence.
            </p>
            <Link className="line" href="/lab">
              Research projects <Arrow />
            </Link>
          </div>
        </div>
      </section>
      <Invitation />
    </div>
  )
}
