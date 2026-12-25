import PageSchema from '@/components/PageSchema'
import { metadataFor, work } from '@/lib/seo.config'
import Link from 'next/link'
import { Arrow, PageIntro } from '@/components/Shared'
import { Invitation } from '@/components/Sections'
import Archive from './Archive'
export const metadata = metadataFor(work)

export default function Work() {
  return (
    <div className="wrap">
      <PageSchema page={work} />
      <div className="work-intro">
        <PageIntro label="Project archive" title="Work" />
        <Link className="line" href="/lab">
          Research lab <Arrow />
        </Link>
      </div>
      <Archive />
      <Invitation />
    </div>
  )
}
