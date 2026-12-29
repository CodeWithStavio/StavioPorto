'use client'
import Image from 'next/image'
import { galleryOrder, screenBase } from '@/lib/screen-assets'
import { useEffect, useMemo, useRef, useState } from 'react'
import MacBook from './MacBook'
import { switchRingsEdition, useGymEdition } from './RingsEdition'
import { ScreenCarousel } from './spatial/ProjectBrowser'
import type { FeaturedProject, Edition } from '@/constants'
import { Arrow } from './Shared'

type ZoomPoint = { x: number; y: number }
type ViewerSource = 'preview' | 'grid' | 'carousel'

const pad = (n: number) => String(n).padStart(2, '0')
function Steps({
  index,
  count,
  change,
  noun,
}: {
  index: number
  count: number
  change: (by: number) => void
  noun: string
}) {
  return (
    <div className="steps">
      <span className="micro" aria-live="polite" aria-atomic="true">
        {pad(index + 1)} <span>/ {pad(count)}</span>
      </span>
      <button className="circle" aria-label={'Previous ' + noun} onClick={() => change(-1)}>
        <Arrow dir="left" />
      </button>
      <button className="circle" aria-label={'Next ' + noun} onClick={() => change(1)}>
        <Arrow dir="right" />
      </button>
    </div>
  )
}
function useSwipe(change: (d: number) => void) {
  const start = useRef<[number, number]>()
  return {
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0]
      start.current = e.touches.length === 1 ? [t.clientX, t.clientY] : undefined
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!start.current) return
      const t = e.changedTouches[0],
        x = t.clientX - start.current[0],
        y = t.clientY - start.current[1]
      start.current = undefined
      if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y) * 1.5) change(x > 0 ? -1 : 1)
    },
  }
}
function ProductMockup({ edition, children }: { edition: Edition; children: React.ReactNode }) {
  if (edition.portrait) return <div className="iphone">{children}</div>
  return <MacBook product={edition.folder}>{children}</MacBook>
}

function DevicePreview({
  title,
  edition,
  open,
}: {
  title: string
  edition: Edition
  open: (i: number, trigger: HTMLButtonElement) => void
}) {
  const phone = edition.portrait
  const [file, caption] = edition.shots[0]
  if (edition.storeListing) {
    return (
      <div className="listing-preview">
        <div className="listing-art">
          {edition.shots.slice(0, 3).map(([id, label], index) => (
            <button
              type="button"
              key={id}
              aria-label={'Enlarge ' + label}
              aria-haspopup="dialog"
              onClick={(e) => open(index, e.currentTarget)}
            >
              <Image
                src={screenBase(edition, 'thumbnail') + id + '.webp'}
                width={608}
                height={1080}
                unoptimized
                priority
                alt={title + ' — ' + label}
              />
            </button>
          ))}
        </div>
        <button
          className="device-preview"
          type="button"
          aria-haspopup="dialog"
          onClick={(e) => open(0, e.currentTarget)}
        >
          <span className="enlarge">
            View all {edition.shots.length} previews <Arrow />
          </span>
        </button>
      </div>
    )
  }
  return (
    <button
      type="button"
      className="device-preview"
      data-phone={phone || undefined}
      aria-label="Enlarge preview"
      aria-haspopup="dialog"
      onClick={(e) => open(0, e.currentTarget)}
    >
      <span className="device-art">
        {phone ? (
          [1, 2, 0]
            .filter((i) => i < edition.shots.length)
            .map((i) => (
              <Image
                key={i}
                src={
                  screenBase(edition, i ? 'thumbnail' : 'preview') + edition.shots[i][0] + '.webp'
                }
                width={1432}
                height={2964}
                alt={i ? '' : title + ' — ' + caption}
                unoptimized
                priority={!i}
              />
            ))
        ) : (
          <MacBook product={edition.folder}>
            <Image
              unoptimized
              priority
              src={screenBase(edition) + file + '.webp'}
              fill
              alt={title + ' — ' + caption}
            />
          </MacBook>
        )}
      </span>
      <span className="enlarge">
        Enlarge preview <Arrow />
      </span>
    </button>
  )
}

function Viewer({
  edition,
  title,
  index,
  changeScreen,
  close,
}: {
  edition: Edition
  title: string
  index: number
  changeScreen: (index: number) => void
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const zoomButton = useRef<HTMLButtonElement>(null)
  const [zoom, setZoom] = useState<ZoomPoint | null>(null)
  const [failedPath, setFailedPath] = useState('')
  const frames = edition.shots
  const [file, label] = frames[index]
  const defaultZoom =
    edition.folder === 'ee-institution' && file === 'queue'
      ? { x: 0.3, y: 0.79 }
      : { x: 0.5, y: edition.portrait ? 0.3 : 0.5 }
  const path = screenBase(edition, zoom ? 'original' : 'preview') + file
  function select(i: number) {
    if (document.activeElement === stage.current) zoomButton.current?.focus({ preventScroll: true })
    changeScreen((i + frames.length) % frames.length)
    setZoom(null)
    setFailedPath('')
  }
  const change = (dir: number) => select(index + dir)
  const swipe = useSwipe(change)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    document.dispatchEvent(new Event('gallerychange'))
    dialog
      .querySelector<HTMLButtonElement>('[aria-label="Close viewer"]')
      ?.focus({ preventScroll: true })
    return () => {
      dialog.close()
      document.dispatchEvent(new Event('gallerychange'))
    }
  }, [])
  useEffect(() => {
    const row = strip.current
    const active = row?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
    if (row && active) {
      if (row.contains(document.activeElement)) active.focus({ preventScroll: true })
      row.scrollLeft = active.offsetLeft + (active.offsetWidth - row.clientWidth) / 2
    }
  }, [index])
  useEffect(() => {
    if (zoom) stage.current?.focus({ preventScroll: true })
  }, [zoom])
  function changeZoom(point: ZoomPoint | null) {
    if (!point) zoomButton.current?.focus({ preventScroll: true })
    setZoom(point)
  }
  function positionZoom(image: HTMLImageElement) {
    if (!zoom || !stage.current) return
    const box = stage.current
    box.scrollTo(
      image.offsetWidth * zoom.x - box.clientWidth / 2,
      image.offsetHeight * zoom.y - box.clientHeight / 2,
    )
  }
  return (
    <dialog
      ref={ref}
      className="gallery-dialog"
      aria-label={title + ' gallery'}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).matches('select') || zoom) return
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          change(e.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <div className={edition.portrait ? 'viewer portrait' : 'viewer'}>
        <header>
          <div>
            {title}{' '}
            <small>
              {edition.name}
              {edition.sample ? ' · Sample data' : ''}
            </small>
          </div>
          <div className="steps">
            <button
              ref={zoomButton}
              className="circle"
              aria-pressed={!!zoom}
              aria-label="Zoom image"
              onClick={() => changeZoom(zoom ? null : defaultZoom)}
            >
              {zoom ? '−' : '+'}
            </button>
            <button className="circle" aria-label="Close viewer" onClick={close}>
              ×
            </button>
          </div>
        </header>
        <div
          ref={stage}
          tabIndex={zoom ? 0 : -1}
          key={file + (zoom ? '-zoom' : '')}
          className={'stage' + (zoom ? ' zoom' : '')}
          {...(!zoom ? swipe : {})}
        >
          {failedPath === path ? (
            <p role="status">This view couldn’t load. Try another screen.</p>
          ) : (
            <ProductMockup edition={edition}>
              <Image
                className="frame"
                onError={() => setFailedPath(path)}
                onLoad={(e) => positionZoom(e.currentTarget)}
                unoptimized
                src={path + '.webp'}
                width={edition.storeListing ? 1080 : edition.portrait ? 900 : 1920}
                height={edition.storeListing ? 1920 : edition.portrait ? 1800 : 1080}
                alt={title + ' — ' + label}
                onClick={(e) => {
                  const image = e.currentTarget
                  if (zoom) return changeZoom(null)
                  if (!image.naturalWidth) return
                  const rect = image.getBoundingClientRect()
                  const scale = Math.min(
                    rect.width / image.naturalWidth,
                    rect.height / image.naturalHeight,
                  )
                  changeZoom({
                    x:
                      0.5 + (e.clientX - rect.left - rect.width / 2) / (image.naturalWidth * scale),
                    y:
                      0.5 +
                      (e.clientY - rect.top - rect.height / 2) / (image.naturalHeight * scale),
                  })
                }}
              />
            </ProductMockup>
          )}
        </div>
        <div className="viewer-foot">
          <select
            aria-label="Jump to screen"
            value={index}
            onChange={(e) => select(Number(e.target.value))}
          >
            {frames.map(([id, text], i) => (
              <option key={id} value={i}>
                {text}
              </option>
            ))}
          </select>
          <Steps index={index} count={frames.length} noun="screen" change={change} />
        </div>
        <div className="screen-strip" role="group" aria-label="Screen thumbnails" ref={strip}>
          {frames.map(([id, text], i) => (
            <button
              type="button"
              key={id}
              aria-label={'Show ' + text}
              title={text}
              aria-pressed={i === index}
              onClick={() => select(i)}
            >
              <Image
                unoptimized
                src={'/assets/' + edition.folder + '/index/' + id + '.webp'}
                width={edition.storeListing ? 61 : edition.portrait ? 54 : 192}
                height={108}
                alt=""
              />
            </button>
          ))}
        </div>
      </div>
    </dialog>
  )
}

export default function Gallery({
  project: item,
  guided,
  children,
}: {
  project: FeaturedProject
  guided: boolean
  children?: React.ReactNode
}) {
  const gallery = useRef<HTMLElement>(null)
  const previewTrigger = useRef<HTMLButtonElement | null>(null)
  const [carousel, setCarousel] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const gym = useGymEdition()
  const version = Number(item.slug === 'rings' && gym)
  const [selection, setSelection] = useState<{
    version: number
    index: number
    source?: ViewerSource
  }>()
  const current = selection?.version === version ? selection : undefined
  const index = current?.index ?? 0
  const source = current?.source
  const original = item.editions[version] || item.editions[0]
  const edition = useMemo(() => galleryOrder(original), [original])
  const collapsible = edition.shots.length > 6
  function select(index: number, from = source) {
    if (from === 'grid' && collapsible && index >= 3) setExpanded(true)
    setSelection({ version, index, source: from })
  }
  function closeViewer() {
    setSelection({ version, index })
    const target =
      source === 'carousel'
        ? '.shelf-strip button[aria-pressed="true"]'
        : source === 'grid'
          ? `.thumbs button[data-screen="${index}"]`
          : '.device-preview'
    requestAnimationFrame(() => {
      const button =
        source === 'preview' && previewTrigger.current?.isConnected
          ? previewTrigger.current
          : gallery.current?.querySelector<HTMLButtonElement>(target)
      button?.focus({ preventScroll: true })
      if (source === 'grid') button?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    })
  }
  useEffect(() => {
    setSelection(undefined)
    setExpanded(false)
  }, [version])
  const path = screenBase(edition, 'thumbnail')
  function switchVersion(next: number) {
    switchRingsEdition(next === 1)
  }
  const versions = item.editions.length > 1 && (
    <div className="versions" role="group" aria-label="Rings product">
      {item.editions.map((ed, i) => (
        <button key={ed.folder} aria-pressed={i === version} onClick={() => switchVersion(i)}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path
              d={
                i === 0
                  ? 'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 19h2'
                  : 'M4 4h16v13H4z M1 20h22'
              }
            />
          </svg>
          {ed.name}
        </button>
      ))}
    </div>
  )
  const visible = collapsible && !expanded ? edition.shots.slice(0, 3) : edition.shots
  const viewer = source && (
    <Viewer
      title={item.title}
      edition={edition}
      index={index}
      changeScreen={select}
      close={closeViewer}
    />
  )
  return (
    <section ref={gallery} id="gallery" aria-label={item.title} className="gallery case">
      <div className="showcase">
        <div className="show-info">
          {guided && (
            <header className="case-intro">
              <span className="micro">{item.subject}</span>
              <h1>{item.title}</h1>
              {versions}
            </header>
          )}
          <div aria-live="polite" className="story">
            {!guided && (
              <span className="micro">
                {item.field} · {item.role}
              </span>
            )}

            <p key={edition.folder} className="rise">
              {edition.contribution}
            </p>
          </div>
          {guided && (
            <div className="case-media">
              <span>{item.role}</span>
            </div>
          )}
        </div>
        <DevicePreview
          key={edition.folder}
          title={item.title}
          edition={edition}
          open={(i, trigger) => {
            previewTrigger.current = trigger
            select(i, 'preview')
          }}
        />
      </div>
      {children}
      {item.slug === 'rings' && <div id="gym-crm-screens" />}
      <div className="gallery-heading" id="screens">
        <div>
          <h2>{edition.storeListing ? 'Google Play previews' : 'Product screens'}</h2>
          <span>
            {edition.shots.length} views{edition.sample ? ' · Sample data' : ''}
            {guided && ' · Select to enlarge'}
          </span>
        </div>
        <div className="screen-mode" role="group" aria-label="Screen layout">
          <button aria-pressed={!carousel} onClick={() => setCarousel(false)}>
            Grid
          </button>
          <button aria-pressed={carousel} onClick={() => setCarousel(true)}>
            Carousel
          </button>
        </div>
      </div>
      {carousel ? (
        <ScreenCarousel
          key={edition.folder}
          edition={edition}
          shot={index}
          setShot={select}
          open={(i) => select(i, 'carousel')}
        />
      ) : (
        <div
          id="product-screens"
          data-listing={edition.storeListing || undefined}
          className={'thumbs' + (edition.portrait ? ' portrait' : '')}
          key={edition.folder}
        >
          {visible.map(([file, caption], i) => (
            <button
              key={file}
              data-screen={i}
              onClick={() => select(i, 'grid')}
              aria-haspopup="dialog"
              aria-label={caption}
            >
              <div className="proof">
                <ProductMockup edition={edition}>
                  <Image
                    src={path + file + '.webp'}
                    width={edition.storeListing ? 608 : edition.portrait ? 450 : 800}
                    height={edition.storeListing ? 1080 : edition.portrait ? 900 : 500}
                    unoptimized
                    alt={item.title + ' ' + edition.name + ' — ' + caption}
                  />
                </ProductMockup>
              </div>
              <span>
                {caption} <Arrow />
              </span>
            </button>
          ))}
        </div>
      )}
      {!carousel && collapsible && (
        <button
          className="line show-screens"
          aria-controls="product-screens"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? 'Show fewer screens' : 'View all ' + edition.shots.length + ' screens'}
          <Arrow dir={expanded ? 'top' : 'down'} />
        </button>
      )}
      {viewer}
    </section>
  )
}
