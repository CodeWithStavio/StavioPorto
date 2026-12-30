'use client'

import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (command: string, ...args: unknown[]) => void
    [key: `ga-disable-${string}`]: boolean | undefined
  }
}

let activeId: string | undefined
let vitalsStarted = false

export function track(name: string, params: Record<string, unknown> = {}) {
  if (!activeId || window[`ga-disable-${activeId}`]) return
  window.gtag?.('event', name, { send_to: activeId, ...params })
}

// A successful submission is a conversion. Never pass any form values to GA.
export function trackContactSubmit() {
  track('generate_lead')
}

function download(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest('a[download][href="/resume.pdf"]')) {
    track('file_download', { file_name: 'resume.pdf', file_extension: 'pdf' })
  }
}

function startVitals() {
  if (vitalsStarted) return
  vitalsStarted = true
  void import('web-vitals').then(({ onCLS, onINP, onFCP, onLCP, onTTFB }) => {
    for (const observe of [onCLS, onINP, onFCP, onLCP, onTTFB]) {
      observe(({ name, value }) => track(name, {
        value: Math.round(name === 'CLS' ? value * 1000 : value),
        non_interaction: true,
      }))
    }
  }).catch(() => {})
}

function initTag(id: string) {
  window[`ga-disable-${id}`] = false
  if (document.getElementById('stavio-ga4')) return

  window.dataLayer = window.dataLayer || []
  window.gtag = function () {
    // The Google tag consumes the arguments object for each queued command.
    window.dataLayer!.push(arguments)
  }
  window.gtag('js', new Date())
  // Set URL fields globally so later route changes also apply to conversions.
  window.gtag('set', {
    page_location: location.origin + location.pathname,
    page_referrer: document.referrer ? new URL(document.referrer).origin : '',
  })
  window.gtag('config', id, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_domain: 'none',
    cookie_expires: 30 * 24 * 60 * 60,
  })

  const script = document.createElement('script')
  script.id = 'stavio-ga4'
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
  script.onerror = () => script.remove()
  document.head.appendChild(script)
}

export function forgetAnalytics(id: string) {
  window[`ga-disable-${id}`] = true
  for (const name of ['_ga', '_ga_' + id.slice(2)]) {
    document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax'
  }
}

// Mounted by VisitPrivacy only after opt-in and only on known public routes.
// History-based enhanced measurement is off in this stream. Emit one page view
// per route, excluding fragments, arbitrary query values and contact form input.
export default function Analytics({ id, route }: { id: string; route: string }) {
  const previous = useRef<string>()
  useEffect(() => {
    initTag(id)
    activeId = id
    startVitals()
    document.addEventListener('click', download, true)
    return () => {
      activeId = undefined
      window[`ga-disable-${id}`] = true
      document.removeEventListener('click', download, true)
    }
  }, [id])

  useEffect(() => {
    const url = location.origin + route
    if (previous.current === url) return
    const referrer = previous.current || (document.referrer ? new URL(document.referrer).origin : '')
    const page = { page_location: url, page_referrer: referrer, page_title: document.title }
    window.gtag?.('set', page)
    track('page_view', page)
    previous.current = url
  }, [route])
  return null
}
