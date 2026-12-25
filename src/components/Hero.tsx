import Link from 'next/link'
import { Arrow } from './Shared'
import { profile, socials } from '@/constants'
import ProjectIndex from './ProjectIndex'

export default function Hero() {
  return (
    <header className="identity">
      <div>
        <h1>
          Mustafa <span>Alhassny</span>
          <i className="period" />
        </h1>
        <p className="role">{profile.title}</p>
        <p className="bio">
          I lead five developers at Brand in Mark. We build React Native apps, the APIs behind them
          and the dashboards teams use every day.
        </p>
        <div className="connections">
          <Link className="contact-link" href="/contact">
            Get in touch <Arrow />
          </Link>
          <a href={socials[1][1]} target="_blank" rel="noreferrer">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .7a11.5 11.5 0 0 0-3.63 22.41c.58.1.79-.25.79-.55v-2.16c-3.22.7-3.9-1.37-3.9-1.37-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.38.96.1-.75.4-1.26.74-1.55-2.57-.29-5.27-1.28-5.27-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.6.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.28 5.69.42.36.79 1.06.79 2.14v3.18c0 .31.2.66.8.55A11.5 11.5 0 0 0 12 .7Z" />
            </svg>
            GitHub
          </a>
        </div>
      </div>
      <ProjectIndex />
    </header>
  )
}
