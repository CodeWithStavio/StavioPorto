'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { forgetVisit, startVisit } from '@/lib/visit-client'
import './visit-privacy.css'

function privacySignal() {
  return navigator.doNotTrack === '1' ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
}

export default function VisitPrivacy({ routes, telegram }: { routes: string[]; telegram: boolean }) {
  const path = usePathname() ?? ''
  const route = routes.includes(path) ? path : ''
  const key = 'stavio.visit-choice.v1'
  const choice = telegram ? 'allow-mail-telegram' : 'allow-mail'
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
      if (blocked && saved === choice) forgetVisit()
    }
    sync()
    function storage(event: StorageEvent) {
      if (!event.key || event.key === key) sync()
    }
    window.addEventListener('storage', storage)
    return () => window.removeEventListener('storage', storage)
  }, [choice])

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
    if (!allowed) return
    const session = startVisit()
    tracker.current = session
    return () => {
      session.stop()
      tracker.current = undefined
    }
  }, [allowed])

  useEffect(() => {
    tracker.current?.navigate(route)
  }, [route, allowed])

  function choose(share: boolean) {
    try { localStorage.setItem(key, share ? choice : 'decline') } catch {}
    if (!share) {
      tracker.current?.stop()
      if (allowed) forgetVisit()
    }
    setAllowed(share)
    setOpen(false)
  }

  if (!route) return null
  return (
    <div className="wrap visit-settings">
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
                {allowed ? 'Visit sharing is on.' : 'Share your visit?'} A 30-minute cookie groups
                pages and sections you view. I receive your IP, browser, OS and scrolling by email
                {telegram ? ' and private Telegram chat. CV download requests also send a Telegram alert.' : '.'}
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
