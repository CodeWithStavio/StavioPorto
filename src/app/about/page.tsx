import Technologies from './Technologies'
import PageSchema from '@/components/PageSchema'
import { metadataFor, about } from '@/lib/seo.config'
import Link from 'next/link'
import { expertise, profile } from '@/constants'
import { Arrow, Kicker } from '@/components/Shared'
import { Timeline } from '@/components/Sections'

export const metadata = metadataFor(about)

export default function About() {
  return (
    <div className="wrap about">
      <PageSchema page={about} />
      <div className="cv-layout">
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
            <p>
              I’m {profile.fullName}. I go by Stavio online and publish code as{' '}
              <a href={'https://github.com/' + profile.github} rel="me">{profile.github}</a>.
              {' '}{profile.bio}
            </p>
            <p>
              At <Link href="/work/two-connect">Two Connect</Link> I build tools to trace failed
              orders from checkout to warehouse. I also built the student CRM for{' '}
              <Link href="/work/ee-institution">EE-Institution</Link> and led five developers at
              Brand in Mark on <Link href="/work/rings">Rings</Link> and{' '}
              <Link href="/work/head2toes">Head2Toes</Link>.
            </p>
            <div className="actions">
              <a href="/resume.pdf" className="line" download>
                Download résumé <Arrow dir="down" />
              </a>
              <Link href="/contact" className="line">
                Contact <Arrow dir="right" />
              </Link>
            </div>
          </div>
        </header>
        <div className="cv-chapters">
          <section>
            <h2>Experience</h2>
            <Timeline />
          </section>
          <section>
            <div>
              <h2>
                How I lead
                <i className="period" />
              </h2>
              <div>
                <p>
                  I start with the decision someone needs to make. On{' '}
                  <Link href="/work/two-connect#interface">Two Connect</Link>, an operator needs to
                  know why an invoice failed and whether it’s safe to retry. That question shapes
                  both the screen and the API.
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
                  <span>{e.examples.length} projects</span>
                  <Arrow dir="right" />
                </Link>
              ))}
            </div>
          </section>
          <Technologies />
          <section>
            <div>
              <h2>Arab International University</h2>
              <div>
                <p>
                  I graduated in Damascus in June 2025 with a bachelor’s degree in Informatics
                  Technology Engineering, specializing in artificial intelligence.
                </p>
                <Link className="line" href="/lab">
                  Research projects <Arrow dir="right" />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
