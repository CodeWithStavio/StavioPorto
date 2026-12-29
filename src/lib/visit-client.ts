import { sections, visitLifetime, type VisitPage } from './visit'

const idleLimit = 30 * 60_000
let locationAllowed = false

// The contact form can share the active opt-in without widening the visit cookie's scope.
export function sharingLocation() {
  return locationAllowed
}

type PageState = VisitPage & {
  reload: boolean
  started: number
  active: number
  dirty: boolean
  receipt?: string | null
}

function newPage(path: string, reload: boolean): PageState {
  return {
    path, reload, sections: [], scroll: 0,
    started: Date.now(), active: Date.now(), dirty: true,
  }
}

export function forgetVisit() {
  void fetch('/api/visits', { method: 'DELETE', keepalive: true, referrerPolicy: 'origin' })
    .catch(() => {})
}

function sendReport(
  { path, sections, scroll }: VisitPage,
  action: { receipt?: string; reload: boolean } | { event: 'cv-download' },
) {
  return fetch('/api/visits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      consent: true, locationConsent: sharingLocation() || undefined,
      pages: [{ path, sections, scroll }], ...action,
    }),
    referrerPolicy: 'origin',
    keepalive: true,
  })
}

// A fresh page opens a fresh Telegram notification. Edits belong only to that
// page. The server groups the notifications with a short-lived first-party cookie.
export function startVisit(shareLocation: boolean) {
  locationAllowed = shareLocation
  let state: PageState | undefined
  let stopped = false
  let timer = 0
  let queue = Promise.resolve()

  function changed() {
    if (!state || stopped || state.receipt === null) return
    state.dirty = true
    state.active = Date.now()
    if (!timer) timer = window.setTimeout(flush, state.receipt ? 4000 : 400)
  }

  function flush() {
    clearTimeout(timer)
    timer = 0
    const view = state
    if (stopped || !view?.dirty || view.receipt === null) return
    view.dirty = false
    // Keep requests in order if navigation happens during the initial SMTP send.
    queue = queue.then(async () => {
      if (stopped || view.receipt === null) return
      const { receipt, reload } = view
      try {
        const result = await sendReport(view, { receipt, reload })
        if (receipt === undefined) view.receipt = result.ok ? (await result.json()).receipt ?? null : null
      } catch {
        // Never repeat a start notification on an ambiguous response.
        if (receipt === undefined) view.receipt = null
      }
    })
  }

  function current() {
    if (!state || stopped || document.hidden) return
    const now = Date.now()
    if (now - state.active >= idleLimit || now - state.started >= visitLifetime) {
      state = newPage(state.path, false)
    }
    if (state.dirty) changed()
    return state
  }

  function record(label: string) {
    const page = current()
    if (page && !page.sections.includes(label) && page.sections.length < 16) {
      page.sections.push(label)
      changed()
    }
  }

  // Observe only named portfolio regions. Never read arbitrary DOM content.
  const selector = [...Object.keys(sections), '[data-visit-project]'].join(',')
  const dwell = new Map<Element, number>()
  function disconnect() {
    visible.disconnect()
    dwell.forEach((id) => clearTimeout(id))
    dwell.clear()
  }
  const visible = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      clearTimeout(dwell.get(target))
      dwell.delete(target)
      if (!isIntersecting || !target.isConnected) continue
      const part = Object.keys(sections).find((key) => target.matches(key))
      const label = part ? sections[part] : target.getAttribute('data-visit-project')
      // Exclude the transient footer during streaming and sections swept past
      // in a fast scroll. Do not treat a visible section as proof of reading.
      if (label) dwell.set(target, window.setTimeout(() => {
        dwell.delete(target)
        if (target.isConnected && !document.querySelector('main .loading')) record(label)
      }, 250))
    }
  }, { rootMargin: '-72px 0px -36px 0px' })

  function observe() {
    document.querySelectorAll(selector).forEach((el) => visible.observe(el))
  }

  const mounts = new MutationObserver((changes) => {
    if (changes.some((change) => Array.from(change.addedNodes).some(
      (el) => el instanceof Element && (el.matches(selector) || el.querySelector(selector)),
    ))) observe()
  })
  const main = document.querySelector('main')
  if (main) mounts.observe(main, { childList: true, subtree: true })

  let frame = 0
  function scroll() {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (scrollY < 8 || document.querySelector('main .loading')) return
      const page = current()
      const range = document.documentElement.scrollHeight - innerHeight
      if (!page || range <= 0) return
      // Record the first movement, then at most ten progress milestones per page.
      const depth = Math.max(1, Math.min(100, Math.floor(scrollY / range * 10) * 10))
      if (depth > page.scroll) {
        page.scroll = depth
        changed()
      }
    })
  }
  function click(event: MouseEvent) {
    if (!(event.target instanceof Element) || !event.target.closest('a[download][href="/resume.pdf"]')) return
    const page = current()
    // Send immediately, even if the first page report is still awaiting SMTP.
    // A native download exposes the request, not whether the file was saved.
    if (page) void sendReport(page, { event: 'cv-download' }).catch(() => {})
  }
  function show() {
    if (document.hidden) void flush()
    else {
      current()
      disconnect()
      observe()
    }
  }
  function restored(event: PageTransitionEvent) {
    if (event.persisted && state) {
      state = newPage(state.path, false)
      show()
    }
  }
  window.addEventListener('pageshow', restored)
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', show)
  document.addEventListener('click', click, true)

  return {
    navigate(path: string) {
      if (state?.path === path) return
      if (state?.dirty) void flush()
      const reload = !state && (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload'
      state = path ? newPage(path, reload) : undefined
      disconnect()
      cancelAnimationFrame(frame)
      frame = 0
      if (!path) return
      current()
      observe()
    },
    stop() {
      stopped = true
      locationAllowed = false
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      disconnect()
      mounts.disconnect()
      window.removeEventListener('pageshow', restored)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', show)
      document.removeEventListener('click', click, true)
    },
  }
}
