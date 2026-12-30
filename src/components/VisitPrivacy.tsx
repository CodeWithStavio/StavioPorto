'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FiChevronDown } from 'react-icons/fi'
import { forgetVisit, startVisit } from '@/lib/visit-client'
import type { PostHogProject } from '@/lib/visit'
import Analytics, { forgetAnalytics, track } from './Analytics'
import './visit-privacy.css'

function privacySignal() {
  return navigator.doNotTrack === '1' ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
}

interface VisitOptions {
  routes: string[]
  telegram: boolean
  project?: PostHogProject
  analytics?: string
}

export default function VisitPrivacy({ routes, telegram, project, analytics }: VisitOptions) {
  const path = usePathname() ?? ''
  const route = routes.includes(path) ? path : ''
  const known = Boolean(route)
  const key = 'stavio.visit-choice.v1'
  const choice = 'allow-v2' + (telegram ? '-telegram' : '') +
    (analytics ? '-ga4' : '') + (project ? '-posthog' : '')
  const [allowed, setAllowed] = useState(false)
  const [replay, setReplay] = useState(false)
  const [record, setRecord] = useState(false)
  const [open, setOpen] = useState<'auto' | 'settings' | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)
  const tracker = useRef<ReturnType<typeof startVisit>>()

  useEffect(() => {
    function sync() {
      const blocked = privacySignal()
      let saved: string | null = null
      try { saved = localStorage.getItem(key) } catch {}
      setBlocked(blocked)
      const withReplay = !!project && saved === choice + '-replay'
      const granted = saved === choice || withReplay
      setOpen(!granted && saved !== 'decline' && !blocked ? 'auto' : null)
      setAllowed(granted && !blocked)
      setReplay(withReplay && !blocked)
      setRecord(withReplay && !blocked)
      if (telegram && blocked && granted) forgetVisit()
      if (analytics && (blocked || saved === 'decline')) forgetAnalytics(analytics)
    }
    sync()
    function storage(event: StorageEvent) {
      if (!event.key || event.key === key) sync()
    }
    window.addEventListener('storage', storage)
    return () => window.removeEventListener('storage', storage)
  }, [choice, analytics, telegram, project])

  const closePanel = useCallback(() => {
    if (open === 'settings' && panel.current?.contains(document.activeElement)) {
      trigger.current?.focus({ preventScroll: true })
    }
    setOpen(null)
  }, [open])

  // Browsing past the prompt never counts as permission. Only move focus
  // when the visitor deliberately opens the panel from the footer.
  useEffect(() => {
    if (!open) {
      setExpanded(false)
      return
    }
    if (open === 'settings') panel.current?.querySelector('button')?.focus({ preventScroll: true })
    const start = scrollY
    function dismiss(event: Event) {
      if (event instanceof KeyboardEvent) {
        if (event.key === 'Escape') closePanel()
        return
      }
      if (event.type === 'scroll' && Math.abs(scrollY - start) < 70) return
      if (event.target instanceof Element && event.target.closest('.visit-choice, .visit-settings')) return
      if (event.type === 'focusin' && !(event.target instanceof Element && event.target.closest('form'))) return
      setOpen(null)
    }
    window.addEventListener('scroll', dismiss, { passive: true })
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      window.removeEventListener('scroll', dismiss)
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open, closePanel])

  useEffect(() => {
    if (!allowed || !known) return
    const session = startVisit({ telegram, project, routes, replay, onEvent: track })
    tracker.current = session
    return () => {
      session.stop()
      tracker.current = undefined
    }
  // Keep the same observer and activity timer across known routes.
  }, [allowed, telegram, project, routes, replay, known])

  useEffect(() => {
    tracker.current?.navigate(route)
  }, [route, allowed, replay, telegram, project, routes])

  function choose(share: boolean) {
    const recording = share && !!project && record
    try { localStorage.setItem(key, share ? choice + (recording ? '-replay' : '') : 'decline') } catch {}
    if (!share) {
      tracker.current?.stop()
      if (allowed && telegram) forgetVisit()
      if (analytics) forgetAnalytics(analytics)
    }
    setAllowed(share)
    setReplay(recording)
    setRecord(recording)
    closePanel()
  }

  if (!route) return null
  return (
    <div className="wrap visit-settings">
      {allowed && analytics && <Analytics id={analytics} route={route} />}
      <button
        ref={trigger}
        type="button"
        aria-expanded={Boolean(open)}
        aria-controls={open ? 'visit-choice' : undefined}
        onClick={() => {
          setRecord(replay)
          setOpen(open ? null : 'settings')
        }}
      >
        Visit privacy
      </button>
      {open && createPortal(
        <aside
          ref={panel}
          id="visit-choice"
          className="visit-choice"
          aria-label="Visit privacy"
          data-home={(open === 'auto' && route === '/') || undefined}
        >
          {blocked ? (
            <>
              <p>Your browser’s privacy settings keep visit sharing off.</p>
              <div className="visit-actions">
                <button type="button" onClick={closePanel}>Close</button>
              </div>
            </>
          ) : (
            <>
              <div className="visit-info" tabIndex={expanded ? 0 : undefined}>
                <p id="visit-summary">
                  <strong>{allowed ? 'Analytics enabled.' : 'Allow analytics?'}</strong>{' '}
                  {telegram ? 'Share activity and approximate location.' : 'Share how you use this site.'}
                </p>
                <div id="visit-details" hidden={!expanded}>
                  {telegram && <p>
                    <strong>Telegram.</strong> I receive a private summary of pages, scroll depth,
                    active time, clicks, browser and approximate city and country based on your IP.
                    This location also accompanies messages you send. Cookies group visits for 30 minutes
                    and count return visits for 30 days.
                  </p>}
                  {project && <p>
                    <strong>PostHog.</strong> A cookie links activity across visits for 30 days.
                    I use click maps and error reports. Optional replay shows page changes, scrolling
                    and pointer movements. Forms and personal photos are excluded.
                  </p>}
                  {analytics && <p>
                    <strong>Google Analytics.</strong> Cookies track visits, site speed, CV requests
                    and successful enquiries. Form contents stay out of Analytics.
                  </p>}
                </div>
              </div>
              {project && (
                <label className="visit-replay">
                  <input type="checkbox" checked={record} onChange={event => setRecord(event.target.checked)} />
                  Include masked session replay
                </label>
              )}
              <div className="visit-actions">
                <button
                  type="button"
                  className="visit-toggle"
                  aria-expanded={expanded}
                  aria-controls="visit-details"
                  aria-describedby="visit-summary"
                  onClick={() => setExpanded(!expanded)}
                >
                  Details <FiChevronDown aria-hidden="true" />
                </button>
                <button type="button" onClick={() => choose(false)}>
                  {allowed ? 'Stop sharing' : 'No thanks'}
                </button>
                <button type="button" onClick={() => choose(true)}>
                  {allowed ? record !== replay ? 'Save' : 'Keep sharing' : 'Allow'}
                </button>
              </div>
            </>
          )}
        </aside>,
        document.body,
      )}
    </div>
  )
}
