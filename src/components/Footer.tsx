import Link from 'next/link'
import { profile, socials } from '@/constants'
import { Arrow, Wordmark } from './Shared'
export default function Footer() {
  return (
    <footer className="wrap">
      <div className="end">
        <Wordmark />
        <a href={'mailto:' + profile.email}>{profile.email}</a>
        <div>
          {socials.map(([name, href]) => (
            <a target="_blank" rel="noreferrer" key={name} href={href}>
              {name} <Arrow />
            </a>
          ))}
        </div>
        <Link href="#top" className="circle" aria-label="Back to top">
          <Arrow dir="top" />
        </Link>
      </div>
      <div className="fine">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <Link href="/">
          Home <Arrow />
        </Link>
      </div>
    </footer>
  )
}
