import { socials } from '@/constants'
import { Arrow } from './Shared'
import './social-links.css'

export default function SocialLinks() {
  return (
    <div className="contact-links" role="group" aria-label="Social profiles">
      {socials.map(([name, href]) => (
        <a
          className="brand-link"
          key={href}
          data-network={name}
          href={href}
          target="_blank"
          rel="me noopener noreferrer"
        >
          <span>{name}</span>
          <Arrow />
        </a>
      ))}
    </div>
  )
}
