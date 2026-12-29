'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { FeaturedProject } from '@/constants'
import { Arrow } from './Shared'
import ProductArt from './ProductArt'
import ProjectActions from './ProjectActions'
import { useBackdropProject } from './spatial/Backdrop'

const narratives: Record<string, string> = {
  'two-connect':
    'Retailers use my dashboard to trace a failed order and find the missing item before retrying.',
  head2toes: 'I led the iOS and Android releases and integrated Telr so shoppers could pay in the app.',
  'ee-institution':
    'I linked attendance to prepaid hours so teachers can see each student’s balance after a lesson.',
  offerly: 'I built a map that shows which shops nearby offer discounts on the cards in your wallet.',
}

// One scroll listener per gallery. Only the visible scenes receive transform updates.
export function useShowcase() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState<string>()
  useBackdropProject(visible)
  useEffect(() => {
    const gallery = ref.current
    if (!gallery) return
    const motion = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)')
    let frame = 0
    let inView = false
    const update = () => {
      frame = 0
      if (!inView) return
      const center = window.innerHeight * 0.53
      const scenes = Array.from(gallery.querySelectorAll<HTMLElement>('[data-showcase]'), (el) => ({
        el,
        rect: el.getBoundingClientRect(),
      }))
      let current: string | undefined
      for (const { el, rect } of scenes) {
        if (rect.bottom < 0 || rect.top > window.innerHeight) continue
        if (rect.top <= center && rect.bottom > center) current = el.dataset.showcase
        if (motion.matches) {
          const progress = (center - rect.top - rect.height / 2) / ((innerHeight + rect.height) / 2)
          el.style.setProperty('--travel', progress.toFixed(3))
        }
      }
      // An explicit control under the pointer wins over the scroll position.
      const hovered = gallery.querySelector('.case-action:hover, .quick-links a:hover')
      setVisible(hovered?.closest<HTMLElement>('[data-showcase]')?.dataset.showcase ?? current)
    }
    function queue() {
      if (inView && !frame) frame = requestAnimationFrame(update)
    }
    function highlightLink(event: Event) {
      const link = event.target instanceof Element && event.target.closest('a, button')
      if (!link) return
      const scene = link.closest<HTMLElement>('[data-showcase]')
      if (scene) setVisible(scene.dataset.showcase)
    }
    gallery.addEventListener('focusin', highlightLink)
    gallery.addEventListener('pointerover', queue)
    gallery.addEventListener('pointerleave', queue)
    // Safari fires both scroll and resize while hiding its toolbar. Avoid
    // measuring every offscreen project during the hero's exit.
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView) queue()
      else setVisible(undefined)
    })
    visibility.observe(gallery)
    const observer = new ResizeObserver(queue)
    observer.observe(gallery)
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    motion.addEventListener('change', queue)
    return () => {
      cancelAnimationFrame(frame)
      visibility.disconnect()
      observer.disconnect()
      gallery.removeEventListener('focusin', highlightLink)
      gallery.removeEventListener('pointerover', queue)
      gallery.removeEventListener('pointerleave', queue)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      motion.removeEventListener('change', queue)
    }
  }, [])
  return ref
}

export default function ProjectShowcase({
  project,
  index,
}: {
  project: FeaturedProject
  index: number
}) {
  const { slug, title, subject } = project
  const path = '/work/' + slug
  return (
    <article id={slug} className="highlight" data-showcase={slug} data-visit-project={slug}>
      <div className="project-copy">
        <div className="project-meta">
          <span>{String(index + 1).padStart(2, '0')}</span>
          {subject}
        </div>
        <h3>{title}</h3>
        <p>
          {slug === 'rings' ? (
            <>
              I led the team behind the member app and the{' '}
              <Link href="/work/rings#gym-crm-interface" aria-label="Explore Rings report">
                gym CRM
              </Link>
              . Staff can see who booked each class and who showed up.
            </>
          ) : (
            narratives[slug]
          )}
        </p>
        <div className="project-actions">
          <Link href={path} className="project-link" aria-label={title + ' — case study'}>
            <span className="focus-image">
              <ProductArt project={project} interactive />
            </span>
            <span className="case-action">
              Case study
              <span className="action-arrow" aria-hidden="true">
                <Arrow dir="right" />
                <Arrow dir="right" />
              </span>
            </span>
          </Link>
          <ProjectActions project={project} featured />
        </div>
      </div>
    </article>
  )
}
