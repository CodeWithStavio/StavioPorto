import Link from 'next/link'
import { PageIntro, Arrow } from '@/components/Shared'
export const metadata = { title: 'Page not found — Stavio' }
export default function NotFound() {
  return (
    <div className="wrap block">
      <PageIntro label="404" title="Page not found" />
      <Link className="line" href="/work">
        Browse work <Arrow />
      </Link>
    </div>
  )
}
