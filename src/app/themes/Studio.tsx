'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { experience, profile, projects, socials, type Project } from '@/constants'
import Canvas from '@/components/spatial/Canvas'
import { directions, number, type Direction } from './directions'

const loadSculpture = async () => (await import('./objects')).exhibit
const savedKey = 'stavio.shortlist.v1'
const tabs = ['Home', 'About', 'Work', 'Contact']
const flowNames = {
  gallery: 'Gallery',
  columns: 'Editorial',
  focus: 'Spotlight',
  list: 'Project index',
  reel: 'Film strip',
}

function Save({ active, onSave, name }: { active: boolean; onSave: () => void; name: string }) {
  return (
    <button
      type="button"
      className="ts-save"
      aria-label={'Save ' + name}
      title={active ? 'Remove from saved' : 'Save theme'}
      aria-pressed={active}
      onClick={onSave}
    >
      <svg
        aria-hidden="true"
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill={active ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      >
        <path d="M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5z" />
      </svg>
    </button>
  )
}

function CaseStudy({
  project,
  close,
  next,
}: {
  project: Project
  close: () => void
  next: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={project.title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      className="ts-case"
    >
      <article>
        <div className="ts-between">
          <h3>{project.title}</h3>
          <button onClick={close}>Close ×</button>
        </div>
        <Image className="ts-art" src={'/scenes/' + project.slug + '.webp'} width={1280} height={720} alt="" unoptimized />
        <p>{project.summary}</p>
        <div className="ts-between">
          <Link href={'/work/' + project.slug} className="ts-link">
            Full project ↗
          </Link>
          <button className="ts-link" onClick={next}>
            Next project →
          </button>
        </div>
      </article>
    </dialog>
  )
}

function ProjectShelf({
  items,
  flow,
  open,
}: {
  items: Project[]
  flow: Direction['flow']
  open: (p: Project) => void
}) {
  const [current, select] = useState(0)
  const strip = useRef<HTMLDivElement>(null)
  const item = items[current]
  function step(shift: number) {
    const row = strip.current!
    const limit = row.scrollWidth - row.clientWidth
    const width =
      row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left
    const left =
      shift === 1 && row.scrollLeft >= limit - 1
        ? 0
        : shift === -1 && row.scrollLeft < 1
          ? limit
          : row.scrollLeft + shift * width
    row.scrollTo({
      left,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <section id="ts-work" tabIndex={-1} className="ts-section">
      <div className="ts-between ts-heading">
        <h2>
          Work<sup>{items.length}</sup>
        </h2>
        {flow === 'reel' && (
          <div className="ts-steps">
            <button aria-label="Previous projects" onClick={() => step(-1)}>
              ←
            </button>
            <button aria-label="Next projects" onClick={() => step(1)}>
              →
            </button>
          </div>
        )}
      </div>
      {flow === 'focus' ? (
        <div className="ts-focus">
          <div>
            {items.map((p, i) => (
              <button key={p.slug} aria-pressed={current === i} onClick={() => select(i)}>
                {p.title}
              </button>
            ))}
          </div>
          <button className="ts-feature" onClick={() => open(item)}>
            <Image
              src={'/scenes/' + item.slug + '.webp'}
              width={1200}
              height={675}
              alt=""
              unoptimized
            />
            <span className="ts-between">
              {item.subject}
              <span>View {item.title} ↗</span>
            </span>
          </button>
        </div>
      ) : (
        <div data-flow={flow} ref={strip} className="ts-projects">
          {items.map((p, i) => (
            <button onClick={() => open(p)} key={p.slug}>
              <Image
                src={'/scenes/' + p.slug + '.webp'}
                width={1200}
                height={675}
                alt=""
                unoptimized
              />
              <span className="ts-num">{number(i)}</span>
              <strong>{p.title}</strong>
              <span>{p.subject}</span>
              <span aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

function Portfolio({ index }: { index: number }) {
  const d = directions[index]
  const [paused, pause] = useState(false)
  const [project, show] = useState<Project>()
  useEffect(() => show(undefined), [index])
  const items: Project[] = [...projects.slice(d.lead), ...projects.slice(0, d.lead)]
  const url = '#' + number(index)
  const style = {
    '--paper': d.paper,
    '--ink': d.ink,
    '--spot': d.accent,
    '--alloy': d.alloy,
  } as CSSProperties
  const side = d.layout === 'index' || d.layout === 'ledger'
  return (
    <div
      className="ts-portfolio"
      style={style}
      data-theme={number(index)}
      data-layout={d.layout}
      data-type={d.type}
    >
      <div className="ts-cover" id="ts-home" tabIndex={-1}>
        <header className="ts-head">
          <a className="ts-logo" href={url}>
            Stavio<span>.</span>
          </a>
          <nav aria-label="Portfolio">
            {tabs.map((tab, i) => (
              <a key={tab} href={url + (i ? '/' + tab.toLowerCase() : '')}>
                {tab}
              </a>
            ))}
          </nav>
          <a className="ts-resume" href="/resume.pdf" download title="Download résumé (PDF)">
            {profile.name} ↓
          </a>
        </header>
        <div className="ts-composition">
          <h1>
            Mustafa{' '}
            <span>
              Alhassny<i>.</i>
            </span>
          </h1>
          <div className="ts-role">{profile.title}</div>
          <div className="ts-art">
            <div
              className="ts-object"
              style={{ backgroundImage: 'url(/theme-previews/' + number(index) + '.webp)' }}
            >
              <Canvas load={loadSculpture} value={index} focus={paused ? 1 : 0} />
            </div>
            <div className="ts-drag">
              <span>Drag to rotate</span>
              <button
                aria-label={paused ? 'Play motion' : 'Pause motion'}
                onClick={() => pause(!paused)}
              >
                {paused ? 'Play' : 'Pause'}
              </button>
            </div>
          </div>
          <div className="ts-intro">
            <p>{profile.bio}</p>
            <a className="ts-link" href={url + '/work'}>
              View work <span>↓</span>
            </a>
          </div>
          {side && (
            <div className="ts-index">
              {items.slice(0, 3).map((p, i) => (
                <button key={p.slug} onClick={() => show(p)}>
                  <span className="ts-num">{number(i)}</span>
                  {p.title}
                  <span>↗</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <section className="ts-section ts-about" id="ts-about" tabIndex={-1}>
        <h2>About</h2>
        <div>
          <p>
            At Two Connect I help commerce teams trace orders across stores and warehouses. At Brand
            in Mark, I led five developers building Rings and Head2Toes.
          </p>
          <div className="ts-jobs" key={index}>
            {experience.map((job) => (
              <details key={job.name + job.role}>
                <summary>
                  {job.name}
                  <small>{job.role}</small>
                </summary>
                <p>{job.dates}</p>
                <p>{job.description}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <ProjectShelf key={index} items={items} flow={d.flow} open={show} />
      <section className="ts-section ts-contact" id="ts-contact" tabIndex={-1}>
        <h2>Contact</h2>
        <a href={'mailto:' + profile.email}>{profile.email} ↗</a>
        <div>
          {socials.map(([name, href]) => (
            <a target="_blank" rel="noreferrer" key={name} href={href}>
              {name} ↗
            </a>
          ))}
          <a href="/resume.pdf" className="ts-mobile-resume" download title="Download résumé (PDF)">
            {profile.name} ↓
          </a>
          <a href={url}>Back to top ↑</a>
        </div>
      </section>
      {project && (
        <CaseStudy
          project={project}
          close={() => show(undefined)}
          next={() => show(items[(items.indexOf(project) + 1) % items.length])}
        />
      )}
    </div>
  )
}

function address() {
  const [, id, section] = location.hash.match(/^#(\d{2})(?:\/(about|work|contact))?$/) || []
  const index = Number(id) - 1
  return { index: directions[index] ? index : -1, section: section || 'home' }
}

export default function Studio() {
  const [route, go] = useState({ index: -1, section: 'home' })
  const [saved, save] = useState<number[]>([])
  const [onlySaved, filter] = useState(false)
  const { index, section } = route
  const galleryScroll = useRef(0)
  useEffect(() => {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(savedKey) || '[]')
      if (Array.isArray(data)) save(directions.map((_, i) => i).filter((i) => data.includes(i)))
    } catch {}
    const read = () => go(address())
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])
  useEffect(() => {
    if (index < 0) {
      window.scrollTo(0, galleryScroll.current)
      return
    }
    const target = document.getElementById('ts-' + section)
    target?.scrollIntoView({ block: 'start' })
    if (!document.activeElement?.closest('.ts-dock')) target?.focus({ preventScroll: true })
  }, [route, index, section])
  const visible = directions.map((_, i) => i).filter((i) => !onlySaved || saved.includes(i))
  const cycle =
    visible.includes(index) && visible.length > 1 ? visible : directions.map((_, i) => i)
  const offset = (delta: number) =>
    '#' +
    number(cycle[(cycle.indexOf(index) + delta + cycle.length) % cycle.length]) +
    (section === 'home' ? '' : '/' + section)
  useEffect(() => {
    if (index < 0) return
    function key(e: KeyboardEvent) {
      if (e.metaKey || e.altKey || e.ctrlKey || document.querySelector('dialog[open]')) return
      if (e.key === 'Escape') location.hash = 'gallery'
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        if (document.activeElement?.closest('[data-flow="reel"], .ts-focus')) return
        e.preventDefault()
        location.hash = offset(e.key === 'ArrowRight' ? 1 : -1)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  function bookmark(id: number) {
    const next = saved.includes(id) ? saved.filter((i) => i !== id) : [...saved, id]
    save(next)
    try {
      localStorage.setItem(savedKey, JSON.stringify(next))
    } catch {}
  }
  function star(i: number) {
    return <Save active={saved.includes(i)} name={directions[i].name} onSave={() => bookmark(i)} />
  }
  return (
    <div
      className="theme-studio"
      onClick={(event) => {
        // Reusing the current hash (e.g. Home after scrolling) fires no hashchange.
        if (
          event.target instanceof Element &&
          event.target.closest('a')?.hash === location.hash &&
          index >= 0
        )
          go(address())
      }}
    >
      {index < 0 ? (
        <div className="ts-wall">
          <div className="ts-between ts-top">
            <Link href="/" className="ts-logo">
              Stavio<span>.</span>
            </Link>
            <Link href="/">← Back to portfolio</Link>
          </div>
          <div className="ts-title">
            <h1>
              Portfolio themes<span>.</span>
            </h1>
            <p>
              Open a theme to explore the full page. Use ← and → to compare, or save your favourites
              on this device.
            </p>
          </div>
          <div className="ts-filter">
            <button aria-pressed={!onlySaved} onClick={() => filter(false)}>
              All themes <span>{directions.length}</span>
            </button>
            <button aria-pressed={onlySaved} onClick={() => filter(true)}>
              Saved <span>{saved.length}</span>
            </button>
          </div>
          {visible.length === 0 && (
            <p className="ts-empty">Use the bookmark icon on a theme to save it here.</p>
          )}
          <div className="ts-options">
            {visible.map((i) => (
              <article key={i}>
                <a
                  href={'#' + number(i)}
                  onClick={() => {
                    galleryScroll.current = window.scrollY
                  }}
                >
                  <Image
                    src={'/theme-previews/' + number(i) + '.jpg'}
                    alt=""
                    width={768}
                    height={480}
                    unoptimized
                  />
                  <div>
                    <span className="ts-num">{number(i)}</span>
                    <strong>{directions[i].name}</strong>
                    <small>{flowNames[directions[i].flow]}</small>
                  </div>
                </a>
                {star(i)}
              </article>
            ))}
          </div>
        </div>
      ) : (
        <>
          <Portfolio index={index} />
          <nav className="ts-dock" aria-label="Themes">
            <a href="#gallery" aria-label="Theme gallery" title="All themes (Esc)">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                <path d="M1 1h5v5H1zM10 1h5v5h-5zM1 10h5v5H1zM10 10h5v5h-5z" />
              </svg>
              <span>Themes</span>
            </a>
            <a aria-label="Previous theme" href={offset(-1)}>
              ←
            </a>
            <span aria-live="polite">
              <small>{number(index)}</small> {directions[index].name}
            </span>
            <a aria-label="Next theme" href={offset(1)}>
              →
            </a>
            {star(index)}
          </nav>
        </>
      )}
    </div>
  )
}
