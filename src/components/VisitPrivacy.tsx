'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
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
  const [open, setOpen] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const tracker = useRef<ReturnType<typeof startVisit>>()

  useEffect(() => {
    function sync() {
      const blocked = privacySignal()
      let saved: string | null = null
      try { saved = localStorage.getItem(key) } catch {}
      setBlocked(blocked)
      setOpen(saved !== choice && saved !== 'decline' && !blocked)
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

  // Browsing past the prompt never counts as permission. It remains available
  // from the footer without covering navigation, filters or form controls.
  useEffect(() => {
    if (!open) return
    const start = scrollY
    function dismiss(event: Event) {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return
      if (event.type === 'scroll' && Math.abs(scrollY - start) < 70) return
      if (event.target instanceof Element && event.target.closest('.visit-choice, .visit-settings')) return
      setOpen(false)
    }
    window.addEventListener('scroll', dismiss, { passive: true })
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', dismiss)
    return () => {
      window.removeEventListener('scroll', dismiss)
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', dismiss)
    }
  }, [open])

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
    setOpen(false)
  }

  if (!route) return null
  return (
    <div className="wrap visit-settings">
      {allowed && analytics && <Analytics id={analytics} route={route} />}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Visit privacy
      </button>
      {open && createPortal(
        <aside className="visit-choice" aria-label="Visit privacy" data-home={route === '/' || undefined}>
          {blocked ? (
            <>
              <p>Your browser has asked me to keep visit reporting off.</p>
              <button type="button" onClick={() => setOpen(false)}>Close</button>
            </>
          ) : (
            <>
              <p>
                {allowed ? 'Visit sharing is on.' : 'Share your visit?'}
                {reports && <> A 30-minute cookie groups your pages and sections. I receive your IP,
                  browser, OS and scrolling by {mail && 'email'}{mail && telegram && ' and '}
                  {telegram && 'private Telegram chat'}.</>}
                {telegram && ' Telegram alerts for visits, CV requests and messages include your approximate city and country from your IP.'}
                {analytics && ' Google Analytics uses cookies to measure visits, site performance, CV requests and successful enquiries. Form contents stay out of Analytics.'}
              </p>
              <div>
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
