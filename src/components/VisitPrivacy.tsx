'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FiChevronDown } from 'react-icons/fi'
import { forgetVisit, startVisit } from '@/lib/visit-client'
import Analytics, { forgetAnalytics } from './Analytics'
import './visit-privacy.css'

function privacySignal() {
  return navigator.doNotTrack === '1' ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
}

interface VisitOptions {
  routes: string[]
  telegram: boolean
  mail: boolean
  analytics?: string
}

export default function VisitPrivacy({ routes, telegram, mail, analytics }: VisitOptions) {
  const path = usePathname() ?? ''
  const route = routes.includes(path) ? path : ''
  const key = 'stavio.visit-choice.v1'
  const reports = mail || telegram
  const choice = 'allow' + (mail ? '-mail' : '') + (telegram ? '-telegram-location' : '') +
    (analytics ? '-ga4' : '')
  const [allowed, setAllowed] = useState(false)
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
      setOpen(saved !== choice && saved !== 'decline' && !blocked ? 'auto' : null)
      setAllowed(saved === choice && !blocked)
      if (reports && blocked && saved === choice) forgetVisit()
      if (analytics && (blocked || saved === 'decline')) forgetAnalytics(analytics)
    }
    sync()
    function storage(event: StorageEvent) {
      if (!event.key || event.key === key) sync()
    }
    window.addEventListener('storage', storage)
    return () => window.removeEventListener('storage', storage)
  }, [choice, analytics, reports])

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
    if (!allowed || !reports) return
    const session = startVisit(telegram)
    tracker.current = session
    return () => {
      session.stop()
      tracker.current = undefined
    }
  }, [allowed, reports, telegram])

  useEffect(() => {
    tracker.current?.navigate(route)
  }, [route, allowed])

  function choose(share: boolean) {
    try { localStorage.setItem(key, share ? choice : 'decline') } catch {}
    if (!share) {
      tracker.current?.stop()
      if (allowed && reports) forgetVisit()
      if (analytics) forgetAnalytics(analytics)
    }
    setAllowed(share)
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
        onClick={() => setOpen(open ? null : 'settings')}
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
                  <strong>{allowed ? 'Visit sharing is on.' : 'Allow analytics cookies?'}</strong>{' '}
                  {reports ? <>
                    {allowed ? 'I see' : 'I’ll see'} your activity, IP and {telegram ? 'approximate location' : 'device details'}.
                  </> : 'Google Analytics measures how you use this site.'}
                </p>
                <div id="visit-details" hidden={!expanded}>
                  {reports && <p>
                    <strong>Visit reports.</strong> A 30-minute cookie groups your pages and sections.
                    I get your IP, browser, operating system and scroll depth by {mail && 'email'}
                    {mail && telegram && ' and '}{telegram && 'private Telegram message'}.
                  </p>}
                  {telegram && <p>
                    <strong>Location.</strong> Telegram alerts for visits, CV requests and messages
                    include your approximate city and country based on your IP.
                  </p>}
                  {analytics && <p>
                    <strong>Google Analytics.</strong> Cookies track visits, site speed, CV requests
                    and successful enquiries. Form contents stay out of Analytics.
                  </p>}
                </div>
              </div>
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
                  {allowed ? 'Keep sharing' : 'Allow'}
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
