'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { projects, type Edition } from '@/constants'
import { useBackdropProject } from '@/components/spatial/Backdrop'
import ProjectBrowser from '@/components/spatial/ProjectBrowser'
import { Arrow } from '@/components/Shared'

const filters = ['All', 'Commercial', 'Research', 'Independent']

export default function Archive() {
  const [preview, setPreview] = useState<string>()
  useBackdropProject(preview)
  const [filter, setFilter] = useState('All')
  useEffect(() => {
    function restore() {
      const key = new URLSearchParams(location.search).get('type')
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
    history.replaceState(null, '', url)
    setFilter(label)
  }
  const items = projects.filter((p) => filter === 'All' || p.category === filter)
  return (
    <section className="archive" aria-label="Project archive">
      <div className="archive-bar">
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
        <ProjectBrowser items={items} label="Preview" />
      </div>
      {items.map((p) => (
        <Link
          key={p.slug}
          href={'/work/' + p.slug}
          className="archive-row"
          onMouseEnter={() => setPreview(p.slug)}
          onMouseLeave={() => setPreview(undefined)}
          onFocus={() => setPreview(p.slug)}
          onBlur={() => setPreview(undefined)}
        >
          <span className="archive-art" aria-hidden="true">
            {p.editions ? (
              <ProductIndex edition={p.editions[0]} />
            ) : p.image ? (
              <span className="archive-images illustrated-thumb">
                <Image
                  unoptimized
                  src={'/assets/archive/' + p.slug + '.webp'}
                  width={175}
                  height={110}
                  alt=""
                />
              </span>
            ) : (
              <span className="micro">{String(projects.indexOf(p) + 1).padStart(2, '0')}</span>
            )}
          </span>
          <div className="archive-title">
            <h2>{p.title}</h2>
            <small>{p.tools.slice(0, 3).join(' · ')}</small>
          </div>
          <span>{p.field}</span>
          <span>{p.role.split(' · ')[0]}</span>
          <Arrow />
        </Link>
      ))}
    </section>
  )
}

function ProductIndex({ edition }: { edition: Edition }) {
  const count = edition.portrait ? 3 : 1
  return (
    <span className={'archive-images ' + edition.folder}>
      {edition.shots.slice(0, count).map(([id]) => (
        <Image
          key={id}
          unoptimized
          src={'/assets/' + edition.folder + '/index/' + id + '.webp'}
          width={edition.portrait ? 60 : 220}
          height={120}
          alt=""
        />
      ))}
    </span>
  )
}
