import PageSchema from '@/components/PageSchema'
import { metadataFor, work } from '@/lib/seo.config'
import Link from 'next/link'
import { Arrow } from '@/components/Shared'
import Archive from './Archive'
export const metadata = metadataFor(work)

export default function Work() {
  return (
    <>
      <PageSchema page={work} />
      <div className="work-intro wrap">
        <h1>Work</h1>
        <Link className="line" href="/lab">
          Research lab <Arrow dir="right" />
        </Link>
      </div>
      <Archive />
    </>
  )
}
