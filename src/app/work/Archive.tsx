'use client'

import ToolList from '@/components/ToolList'
import Link from 'next/link'
import ProductArt from '@/components/ProductArt'
import { useEffect, useState, type CSSProperties } from 'react'
import { projects } from '@/constants'
import { useBackdropProject } from '@/components/spatial/Backdrop'
import ProjectActions from '@/components/ProjectActions'
import { projectPalette } from '@/lib/project-colors'
import ProjectBrowser from '@/components/spatial/ProjectBrowser'
import { Arrow } from '@/components/Shared'
import './directory.css'

const filters = ['All', 'Commercial', 'Research', 'Independent']

export default function Archive() {
  const [preview, setPreview] = useState<string>()
  const [filter, setFilter] = useState('All')
  const items = projects.filter((p) => filter === 'All' || p.category === filter)
  useBackdropProject(preview ?? items[0]?.slug)
  useEffect(() => {
    function restore() {
      const params = new URLSearchParams(location.search)
      const key = params.get('type')
      setPreview(undefined)
      setFilter(filters.find((label) => label.toLowerCase() === key) ?? 'All')
    }
    restore()
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  function choose(label: string) {
    const url = new URL(location.href)
    if (label === 'All') url.searchParams.delete('type')
    else url.searchParams.set('type', label.toLowerCase())
    history.replaceState(history.state, '', url)
    setPreview(undefined)
    setFilter(label)
  }
  return (
    <section className="archive" aria-label="Project archive">
      <div className="archive-bar wrap">
        <div className="filters" role="group" aria-label="Filter work">
          {filters.map((t) => (
            <button key={t} aria-pressed={t === filter} onClick={() => choose(t)}>
              {t}
            </button>
          ))}
        </div>
        <span className="micro" aria-live="polite">
          {items.length} {items.length === 1 ? 'project' : 'projects'}
        </span>
        <ProjectBrowser items={items} />
      </div>
      <div className="catalogue wrap">
        {items.map((p, i) => (
          <article
            key={p.slug}
            id={p.slug}
            data-visit-project={p.slug}
            className="directory-entry"
            style={projectPalette(p.slug) as CSSProperties}
            onMouseEnter={() => setPreview(p.slug)}
            onMouseLeave={() => setPreview(undefined)}
            onFocus={() => setPreview(p.slug)}
            onBlur={() => setPreview(undefined)}
          >
            <Link
              href={'/work/' + p.slug}
              className="archive-row project-link"
              aria-label={p.title + ' — case study'}
            >
              <span className="archive-art" aria-hidden="true">
                <ProductArt project={p} compact priority={i < 2} />
              </span>
              <div className="archive-title">
                <h2>
                  {p.title}
                  <Arrow />
                </h2>
                <span>{p.subject}</span>
              </div>
              <div className="archive-role">
                {p.role.split(' · ')[0]}
                <ToolList tools={p.tools.slice(0, 3)} />
              </div>
            </Link>
            <ProjectActions project={p} />
          </article>
        ))}
      </div>
    </section>
  )
}
