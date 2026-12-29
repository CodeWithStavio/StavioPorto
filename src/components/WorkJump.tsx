'use client'

import { useRouter } from 'next/navigation'
import { projects } from '@/constants'

// The persistent project index only fits beside the projects on wider screens.
export default function WorkJump() {
  const router = useRouter()
  return (
    <select
      className="work-jump"
      aria-label="Jump to project"
      value=""
      onChange={(event) => {
        const slug = event.currentTarget.value
        router.push('/#' + slug)
        document.getElementById(slug)?.querySelector('a')?.focus({ preventScroll: true })
      }}
    >
      <option value="" disabled>
        Jump to project
      </option>
      {projects.map(({ slug, title }) => (
        <option key={slug} value={slug}>
          {title}
        </option>
      ))}
    </select>
  )
}
