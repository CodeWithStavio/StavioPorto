'use client'

import MacBook from './MacBook'
import Image from 'next/image'
import { useState, type PointerEvent, type SyntheticEvent } from 'react'
import { OrderSlip } from './ProjectDetails'
import type { Project } from '@/constants'

const phones: Record<string, string> = {
  rings: 'book',
  head2toes: 'storefront',
  offerly: 'nearby',
}
const desktops: Record<string, string> = {
  'two-connect': 'orders',
  'ee-institution': 'week',
}

function hideOptionalImage(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.style.visibility = 'hidden'
}

function inspect(event: PointerEvent<HTMLSpanElement>) {
  if (event.pointerType !== 'mouse') return
  const screen = event.currentTarget
  const bounds = screen.getBoundingClientRect()
  screen.style.setProperty('--x', ((event.clientX - bounds.left) / bounds.width) * 100 + '%')
  screen.style.setProperty('--y', ((event.clientY - bounds.top) / bounds.height) * 100 + '%')
}

export default function ProductArt({
  project,
  alt = '',
  priority = false,
  interactive = false,
  compact = false,
}: {
  project: Project
  alt?: string
  priority?: boolean
  interactive?: boolean
  compact?: boolean
}) {
  const [failed, setFailed] = useState('')
  const { slug } = project
  if (slug === 'head2toes' && !interactive) {
    return (
      <span className="product-art" data-product={slug} aria-hidden="true">
        <span className="product-layer">
          <Image
            unoptimized
            src={compact ? '/assets/head2toes/preview.webp' : '/scenes/head2toes.webp'}
            fill
            priority={priority}
            alt=""
            draggable={false}
          />
        </span>
      </span>
    )
  }
  const base = '/assets/' + slug + '/'
  const desktop = desktops[slug]
  const backdrop =
    slug === 'head2toes'
      ? '/assets/head2toes/lacquer.webp'
      : slug === 'wave'
        ? '/assets/archive/wave.webp'
        : '/scenes/' + slug + '.webp'
  const still = project.image ?? '/scenes/' + slug + '.webp'
  const failedImage = failed === slug
  const scene = !failedImage && (interactive || compact || !project.image)
  const src = failedImage
    ? still
    : desktop
      ? base + (interactive ? 'screens/' : 'thumbnails/') + desktop + '.webp'
      : phones[slug]
        ? base + 'iphone/' + phones[slug] + '.webp'
        : interactive
          ? base + 'preview.webp'
          : (project.image ?? still)
  const detail = !failedImage && compact && slug === 'acelounge' ? <OrderSlip /> : null
  const report = '/assets/rings-crm/screens/branches.webp'
  const zoom = interactive && desktop && failed !== slug
  return (
    <span
      className="product-art"
      data-static={!scene || undefined}
      data-product={failed === slug ? 'still' : slug}
      aria-hidden={alt ? undefined : true}
    >
      {scene && (
        <Image
          className="scene"
          unoptimized
          src={backdrop}
          fill
          priority={priority}
          alt=""
          draggable={false}
          onError={slug === 'head2toes' ? hideOptionalImage : () => setFailed(slug)}
        />
      )}
      {interactive && !failedImage && slug === 'head2toes' && (
        <Image
          className="companion"
          unoptimized
          src="/assets/head2toes/iphone/selection.webp"
          width={1432}
          height={2964}
          alt=""
          draggable={false}
          onError={hideOptionalImage}
        />
      )}
      {interactive && !failedImage && slug === 'rings' && (
        <span className="rings-dashboard" onPointerMove={inspect}>
          <MacBook product="rings-crm">
            <Image
              unoptimized
              src={report}
              fill
              priority={priority}
              alt=""
              draggable={false}
              onError={() => setFailed(slug)}
            />
            <span className="detail-lens" style={{ backgroundImage: 'url(' + report + ')' }} />
          </MacBook>
        </span>
      )}
      {(!compact || failedImage || detail) && (
        <span key={src} className="product-layer" onPointerMove={zoom ? inspect : undefined}>
          {desktop && !failedImage ? (
            <MacBook product={slug}>
              <Image
                unoptimized
                src={src}
                fill
                priority={priority}
                alt=""
                draggable={false}
                onError={() => setFailed(slug)}
              />
              {zoom && (
                <span className="detail-lens" style={{ backgroundImage: 'url(' + src + ')' }} />
              )}
            </MacBook>
          ) : (
            detail || (
              <Image
                unoptimized
                src={src}
                fill
                priority={priority}
                alt={alt}
                draggable={false}
                onError={src === still ? undefined : () => setFailed(slug)}
              />
            )
          )}
        </span>
      )}
    </span>
  )
}
