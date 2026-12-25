'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useBackdropProject } from './spatial/Backdrop'
import ProjectBrowser from './spatial/ProjectBrowser'
import { featured, projects } from '@/constants'

export default function ProjectIndex() {
  const [active, setActive] = useState(0)
  const [preview, setPreview] = useState<{ index: number; y: number } | null>(null)
  const current = preview?.index ?? active
  const second = active >= featured.length
  useBackdropProject(projects[current].slug)
  function show(index: number) {
    setPreview({ index, y: window.scrollY })
  }
  useEffect(() => {
    const items = projects.map((p) => document.getElementById(p.slug))
    function track() {
      // The title, controls and notes vary in height. Follow the centre of the artwork.
      const centre = innerHeight / 2
      let nearest = Infinity
      let next = 0
      items.forEach((item, i) => {
        // Switching between the Rings app and gym CRM replaces the video node.
        const media = item?.querySelector('video')
        if (!media) return
        const { top, height } = media.getBoundingClientRect()
        const distance = Math.abs(top + height / 2 - centre)
        if (distance < nearest) {
          nearest = distance
          next = i
        }
      })
      // Scrolling a control into view can deliver its scroll event after the click.
      const y = window.scrollY
      setPreview((picked) => (picked?.y === y ? picked : null))
      setActive(next)
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    return () => {
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
    }
  }, [])
  return (
    <div
      className="project-dial"
      onMouseLeave={() => setPreview(null)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPreview(null)
      }}
    >
      <nav aria-label="Jump to project" className="project-index">
        {projects.map((item, i) => (
          <Link
            onMouseEnter={() => show(i)}
            onFocus={() => show(i)}
            onClick={() => setPreview(null)}
            href={'#' + item.slug}
            key={item.slug}
            hidden={i >= featured.length !== second}
            data-highlight={i === current || undefined}
            aria-current={i === active ? 'location' : undefined}
          >
            <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            {item.title}
          </Link>
        ))}
        <Link
          className="index-more"
          href={second ? '#' + projects[0].slug : '#' + projects[featured.length].slug}
        >
          {second ? '↑ First projects' : '↓ More projects'}
        </Link>
      </nav>
      <ProjectBrowser items={projects} index={current} compact />
      <button
        className="advance-preview"
        aria-label="Next project preview"
        onClick={() => show((current + 1) % projects.length)}
      >
        <svg
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path d="m7 4 6 6-6 6" />
        </svg>
      </button>
    </div>
  )
}
