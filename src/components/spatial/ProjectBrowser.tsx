'use client'
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import MacBook from '../MacBook'
import ToolList from '@/components/ToolList'
import Link from 'next/link'
import type { Edition, Project } from '@/constants'
import { screenBase } from '@/lib/screen-assets'
import { projectColor } from '@/lib/project-colors'
import { Arrow } from '../Shared'
import Canvas from './Canvas'
import IndexObject from './IndexObject'
import './browser.css'

const wrap = (index: number, total: number) => (index + total) % total

function source(edition: Edition, index: number, thumbnail = false) {
  return screenBase(edition, thumbnail ? 'thumbnail' : 'preview') + edition.shots[index][0] + '.webp'
}

function tint(slug: string) {
  return { '--project-ink': projectColor(slug) } as CSSProperties
}

function PhoneScreens({ edition, index }: { edition: Edition; index: number }) {
  // Animate smaller textures. At rest the browser paints the original at device resolution.
  const paths = useMemo(() => edition.shots.map((_, i) => source(edition, i, true)), [edition])
  const load = useMemo(
    () => async () => {
      const [module, images] = await Promise.all([
        import('@/lib/spatial/screens'),
        Promise.all(
          paths.map(async (path) => {
            const img = new window.Image()
            img.src = path
            await img.decode()
            return img
          }),
        ),
      ])
      return module.screens(images)
    },
    [paths],
  )
  return (
    <>
      {[-1, 1].map((dir) => (
        <Image
          key={dir}
          unoptimized
          src={paths[wrap(index + dir, paths.length)]}
          width={edition.storeListing ? 608 : 524}
          height={1080}
          alt=""
          draggable={false}
          className={'shelf-side ' + (dir < 0 ? 'before' : 'after')}
        />
      ))}
      <Image
        key={edition.shots[index][0]}
        unoptimized
        draggable={false}
        src={source(edition, index)}
        width={edition.storeListing ? 1080 : 1432}
        height={edition.storeListing ? 1920 : 2964}
        alt={edition.shots[index][1]}
        className="still-screen"
      />
      <Canvas value={index} load={load} still />
    </>
  )
}

function ScreenShelf({
  edition,
  shot,
  setShot,
  open,
}: {
  edition: Edition
  shot: number
  setShot: (index: number) => void
  open?: (index: number) => void
}) {
  const drag = useRef<number>()
  const strip = useRef<HTMLDivElement>(null)
  const original = useRef<HTMLAnchorElement>(null)
  const count = edition.shots.length
  useEffect(() => {
    const row = strip.current!
    const current = row.children[shot] as HTMLElement
    row.scrollLeft = current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2
  }, [shot, edition])
  function step(d: number) {
    setShot(wrap(shot + d, count))
  }
  return (
    <div
      className="shelf"
      style={tint(edition.folder)}
      role="group"
      aria-label={edition.name + ' screens'}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          const next = wrap(shot + (e.key === 'ArrowRight' ? 1 : -1), count)
          setShot(next)
          if (strip.current?.contains(e.target as Node))
            (strip.current.children[next] as HTMLButtonElement).focus({ preventScroll: true })
        }
      }}
    >
      <div
        className="shelf-art"
        data-phone={edition.portrait || undefined}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          drag.current = e.clientX
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerCancel={() => {
          drag.current = undefined
        }}
        onPointerUp={(e) => {
          if (drag.current === undefined || !e.isPrimary) return
          const diff = e.clientX - drag.current
          const rect = e.currentTarget.getBoundingClientRect()
          const fraction = (e.clientX - rect.x) / rect.width
          const halfWidth = edition.storeListing ? 0.264 : 0.23
          const side = edition.portrait ? 0.5 - (halfWidth * rect.height) / rect.width : 0
          drag.current = undefined
          if (Math.abs(diff) > 36) step(diff > 0 ? -1 : 1)
          else if (Math.abs(diff) > 8) return
          else if (fraction < side || fraction > 1 - side) step(fraction < side ? -1 : 1)
          else if (open) open(shot)
          else original.current?.click()
        }}
      >
        {edition.portrait ? (
          <PhoneScreens edition={edition} index={shot} />
        ) : (
          <MacBook product={edition.folder}>
            <Image
              unoptimized
              fill
              src={source(edition, shot)}
              alt={edition.shots[shot][1]}
              draggable={false}
            />
          </MacBook>
        )}
      </div>
      <div className="shelf-controls">
        <div className="shelf-caption" aria-live="polite" aria-atomic="true">
          <small>
            {String(shot + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </small>
          {open ? (
            <button className="inspect-screen" aria-haspopup="dialog" onClick={() => open(shot)}>
              {edition.shots[shot][1]} <Arrow />
            </button>
          ) : (
            <>
              <span>{edition.shots[shot][1]}</span>
              <a
                ref={original}
                className="original"
                target="_blank"
                rel="noreferrer"
                aria-label="Full resolution"
                title="Full resolution"
                href={'/assets/' + edition.folder + '/screens/' + edition.shots[shot][0] + '.webp'}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6" />
                </svg>
              </a>
            </>
          )}
        </div>
        <div className="shelf-selector">
          <button className="circle" aria-label="Previous screen" onClick={() => step(-1)}>
            <Arrow dir="left" />
          </button>
          <div className="shelf-strip" ref={strip}>
            {edition.shots.map(([key, title], i) => (
              <button
                key={key}
                aria-label={'Show screen ' + (i + 1)}
                title={title}
                aria-pressed={i === shot}
                onClick={() => setShot(i)}
              >
                <Image
                  src={source(edition, i, true)}
                  alt=""
                  unoptimized
                  draggable={false}
                  width={90}
                  height={56}
                />
              </button>
            ))}
          </div>
          <button className="circle" aria-label="Next screen" onClick={() => step(1)}>
            <Arrow dir="right" />
          </button>
        </div>
      </div>
    </div>
  )
}

export function ScreenCarousel({
  edition,
  shot,
  setShot,
  open,
}: {
  edition: Edition
  shot: number
  setShot: (index: number) => void
  open: (index: number) => void
}) {
  return (
    <div id="product-screens">
      <ScreenShelf edition={edition} shot={shot} setShot={setShot} open={open} />
    </div>
  )
}

function Viewer({
  items,
  initial,
  close,
}: {
  items: Project[]
  initial: number
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [project, setProject] = useState(initial)
  const [version, setVersion] = useState(0)
  const [shot, setShot] = useState(0)
  const item = items[project]
  const editions = item.editions ?? []
  const edition = editions[version]
  function select(index: number) {
    dialog.current?.scrollTo(0, 0)
    setProject(index)
    setVersion(0)
    setShot(0)
  }
  function step(d: number) {
    if (edition) setShot((i) => wrap(i + d, edition.shots.length))
    else select(wrap(project + d, items.length))
  }
  useEffect(() => {
    const el = dialog.current!
    const trigger = document.activeElement
    function notify() {
      document.dispatchEvent(new Event('gallerychange'))
    }
    el.showModal()
    el.querySelector<HTMLButtonElement>('.browser-close')?.focus({ preventScroll: true })
    notify()
    return () => {
      el.close()
      notify()
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      className="browser-dialog"
      aria-label="Project preview"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest('.shelf') || e.target instanceof HTMLInputElement)
          return
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          step(e.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <div className="browser-wrap" style={tint(item.slug)}>
        <div className="browser-top">
          {items.length > 1 ? (
            <div className="browser-switch">
              <button
                aria-label="Previous project"
                onClick={() => select(wrap(project - 1, items.length))}
              >
                <Arrow dir="left" />
              </button>
              <span className="micro">
                Project {project + 1} / {items.length}
              </span>
              <button
                aria-label="Next project"
                onClick={() => select(wrap(project + 1, items.length))}
              >
                <Arrow dir="right" />
              </button>
            </div>
          ) : (
            <span className="micro">Project preview</span>
          )}
          <button className="circle browser-close" aria-label="Close preview" onClick={close}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="m5 5 14 14m0-14L5 19" />
            </svg>
          </button>
        </div>
        <div className="browser-body">
          <div className="browser-info" aria-live="polite">
            <div className="browser-subject micro">{item.subject}</div>
            <h2>{item.title}</h2>
            <p>{item.summary}</p>
          </div>
          <div className="browser-media" key={item.slug}>
            {edition ? (
              <>
                {(editions.length > 1 || edition.sample) && (
                  <div className="browser-edition">
                    {editions.length > 1 && (
                      <div className="versions">
                        {editions.map((ed, i) => (
                          <button
                            key={ed.folder}
                            aria-pressed={version === i}
                            onClick={() => {
                              setShot(0)
                              setVersion(i)
                            }}
                          >
                            {ed.name}
                          </button>
                        ))}
                      </div>
                    )}
                    {edition.sample && <span className="micro">Sample data</span>}
                  </div>
                )}
                <ScreenShelf key={edition.folder} edition={edition} shot={shot} setShot={setShot} />
              </>
            ) : item.image ? (
              <figure className="browser-object">
                <Image
                  src={'/assets/' + item.slug + '/preview.webp'}
                  unoptimized
                  alt={item.title + ' artwork'}
                  width={620}
                  height={520}
                />
                <figcaption>
                  <ToolList tools={item.tools.slice(0, 3)} />
                </figcaption>
              </figure>
            ) : (
              <div className="text-cover">{item.subject}</div>
            )}
          </div>
          <div className="browser-actions">
            <Link
              className="browser-case"
              onClick={close}
              href={'/work/' + item.slug + (edition?.folder === 'rings-crm' ? '#gym-crm' : '')}
            >
              Open case study <Arrow dir="right" />
            </Link>
            <Link
              className="browser-demo"
              onClick={close}
              href={
                '/work/' +
                item.slug +
                (edition?.folder === 'rings-crm' ? '#gym-crm-interface' : '#interface')
              }
            >
              {edition?.folder === 'rings-crm' ? 'Explore report' : 'Try demo'}{' '}
              <Arrow dir="right" />
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  )
}

export default function ProjectBrowser({
  items,
  index = 0,
  compact = false,
  label = 'Preview projects',
}: {
  items: Project[]
  index?: number
  compact?: boolean
  label?: string
}) {
  const [open, setOpen] = useState(false)
  const item = items[index]
  const edition = item?.editions?.[0]
  if (!item) return null
  return (
    <>
      {compact ? (
        <button
          className="sculpture"
          data-form={index}
          onClick={() => setOpen(true)}
          aria-label={'Preview project — ' + item.title}
          aria-haspopup="dialog"
        >
          <span className="mini-deck" key={item.slug}>
            <IndexObject folder={edition?.folder ?? item.slug} />
          </span>
          <span className="preview-label">
            <span>Preview</span> {item.title} <Arrow />
          </span>
        </button>
      ) : (
        <button className="preview-launch" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <svg
            width="20"
            height="20"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          >
            <path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5" />
          </svg>
          {label}
        </button>
      )}
      {open && <Viewer items={items} initial={index} close={() => setOpen(false)} />}
    </>
  )
}
