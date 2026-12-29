import PageSchema from '@/components/PageSchema'
import Link from 'next/link'
import { metadataFor, lab } from '@/lib/seo.config'
import { Arrow, PageIntro } from '@/components/Shared'
import { LabProjects } from '@/components/Sections'
import '../secondary-pages.css'

export const metadata = metadataFor(lab)

export default function Lab() {
  return (
    <div className="wrap lab-page">
      <PageSchema page={lab} />
      <Link className="line secondary-return" href="/work">
        <Arrow dir="left" /> Back to work
      </Link>
      <PageIntro title="Research lab" label="University projects">
        At Arab International University, I built Wave to detect deepfake news and FUSE to flag
        suspicious wallet payments.
      </PageIntro>
      <LabProjects />
    </div>
  )
}
