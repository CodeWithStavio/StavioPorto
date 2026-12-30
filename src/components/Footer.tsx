import Link from 'next/link'
import { PageAnchor } from './RingsEdition'
import SocialLinks from './SocialLinks'
import { profile } from '@/constants'
import { pages } from '@/lib/seo.config'
import { measurementId, postHogProject, visitDelivery } from '@/lib/visit-config'
import VisitPrivacy from './VisitPrivacy'
import { Arrow, LogoMark, WhatsAppLink } from './Shared'

export default function Footer() {
  const delivery = visitDelivery()
  const analytics = measurementId()
  const project = postHogProject()
  return (
    <footer className="site-footer" id="footer">
      <div className="wrap footer-grid">
        <div className="footer-identity">
          <div className="fine">
            <LogoMark />
            <span>{profile.name}</span>
          </div>
          <div className="footer-direct">
            <a className="footer-email" href={'mailto:' + profile.email}>
              {profile.email}
            </a>
            <WhatsAppLink />
          </div>
        </div>
        <SocialLinks />
        <div className="footer-controls">
          <Link className="footer-actions" href="/contact">
            Get in touch <Arrow />
          </Link>
          <PageAnchor target="top" className="to-top" label="Back to top">
            <Arrow dir="top" />
          </PageAnchor>
        </div>
      </div>
      {(delivery || analytics || project) && (
        <VisitPrivacy
          routes={pages.map(({ path }) => path)}
          telegram={Boolean(delivery)}
          project={project}
          analytics={analytics}
        />
      )}
    </footer>
  )
}
