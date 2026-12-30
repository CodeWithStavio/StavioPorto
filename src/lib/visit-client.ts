import { jobTag, sections, visitIdle, visitSources, type PostHogProject, type VisitAction,
  type VisitPage, type VisitUpdate } from './visit'
import { startProductAnalytics } from './product-analytics'

let locationAllowed = false
export function sharingLocation() {
  return locationAllowed
}

export function contactDelivered() {
  document.dispatchEvent(new Event('stavio:contact-sent'))
}

// Serialize writes to the HttpOnly visit cookie across same-origin tabs.
// On a browser without Web Locks, still order requests within this tab.
let queue = Promise.resolve()
function serialize(work: () => Promise<void>) {
  queue = queue.then(async () => {
    if (navigator.locks) await navigator.locks.request('stavio-visit', work)
    else await work()
  }).catch(() => {})
}

export function forgetVisit() {
  serialize(async () => {
    await fetch('/api/visits', { method: 'DELETE', keepalive: true, referrerPolicy: 'origin' })
  })
}

function attribution() {
  const params = new URLSearchParams(location.search)
  const tag = params.get('utm_campaign') ?? ''
  const campaign = jobTag.test(tag) ? tag : undefined
  const channel = params.get('utm_source')?.toLowerCase()
  let source = visitSources.find(label => label.toLowerCase() === channel)
  if (campaign) source = 'Application'
  if (!source && document.referrer) {
    const host = new URL(document.referrer).hostname
    if (host !== location.hostname) {
      source = visitSources.find(label => host === label.toLowerCase() + '.com' ||
        host.endsWith('.' + label.toLowerCase() + '.com')) ?? 'Referral'
    }
  }
  return { source: source ?? 'Direct / unknown', campaign } as const
}

type Options = {
  telegram: boolean
  routes: string[]
  project?: PostHogProject
  replay: boolean
  onEvent: (name: string, properties: Record<string, string | number>) => void
}

export function startVisit({ telegram, routes, project, replay, onEvent }: Options) {
  locationAllowed = telegram
  const analytics = project && startProductAnalytics(project, routes, replay)
  const { source, campaign } = attribution()
  let page: VisitPage | undefined
  let stopped = false
  let muted = false
  let timer = 0
  let frame = 0
  let lastActive = Date.now()
  let countedAt = lastActive
  let foreground = !document.hidden
  let milliseconds = 0
  let actions = new Set<VisitAction>()
  let lastClick: Element | null = null
  let clickTime = 0
  let clickCount = 0
  let errors = 0

  function track(name: string, extra: Record<string, string | number> = {}) {
    if (!page || stopped) return
    const props = {
      source_group: source,
      ...(campaign && { job_tag: campaign }),
      ...(page.path.startsWith('/work/') && { project: page.path.slice(6) }),
      ...extra,
    }
    analytics?.track(name, page.path, props)
    // GA4 already receives page views, downloads and accepted contacts separately.
    if (!['$pageview', 'cv_requested', 'contact_sent'].includes(name)) onEvent(name, props)
  }

  function accountTime(now: number) {
    if (foreground && page) {
      // Ignore background time, and stop counting 30 seconds after the last input.
      milliseconds += Math.max(0, Math.min(now, lastActive + 30_000) - countedAt)
    }
    countedAt = now
  }

  function flush() {
    clearTimeout(timer)
    timer = 0
    if (!telegram || stopped || muted || !page) return
    const now = Date.now()
    if (now - lastActive >= visitIdle) return
    accountTime(now)
    const seconds = Math.min(120, Math.floor(milliseconds / 1000))
    milliseconds %= 1000
    const data: VisitUpdate = {
      ...page, sections: [...page.sections], seconds, actions: Array.from(actions),
      source, campaign, ...analytics?.ids(),
    }
    serialize(async () => {
      if (stopped || muted) return
      try {
        const response = await fetch('/api/visits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, consent: true, locationConsent: true, replayConsent: replay }),
          referrerPolicy: 'origin',
          keepalive: true,
        })
        // Avoid resending ambiguous starts or flooding a throttled bot.
        if (!response.ok) muted = true
      } catch {
        muted = true
      }
    })
  }

  function schedule(delay = 4000) {
    if (telegram && !muted && !stopped && !timer) timer = window.setTimeout(flush, delay)
  }

  function active() {
    if (!page || stopped || document.hidden) return
    const now = Date.now()
    accountTime(now)
    if (now - lastActive >= visitIdle) {
      page = { path: page.path, sections: [], scroll: 0 }
      muted = false
      milliseconds = 0
      actions.clear()
      track('$pageview')
      schedule(500)
    }
    lastActive = now
    return page
  }

  function action(name: VisitAction) {
    if (!active()) return
    if (name === 'demo_used' && actions.has(name)) return
    actions.add(name)
    track(name)
    flush()
  }

  const selector = [...Object.keys(sections), '[data-visit-project]'].join(',')
  const dwell = new Map<Element, number>()
  function disconnect() {
    visible.disconnect()
    dwell.forEach(id => clearTimeout(id))
    dwell.clear()
  }
  const visible = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      clearTimeout(dwell.get(target))
      dwell.delete(target)
      if (!isIntersecting || !target.isConnected) continue
      const part = Object.keys(sections).find(key => target.matches(key))
      const label = part ? sections[part] : target.getAttribute('data-visit-project')
      if (!label || (!part && !routes.includes('/work/' + label))) continue
      dwell.set(target, window.setTimeout(() => {
        dwell.delete(target)
        if (!page || stopped || document.hidden || !target.isConnected ||
            document.querySelector('main .loading') || page.sections.includes(label) || page.sections.length >= 16) return
        page.sections.push(label)
        track(part ? 'section_visible' : 'project_visible', part ? { section: label } : { project: label })
        schedule()
      }, 250))
    }
  }, { rootMargin: '-72px 0px -36px 0px' })

  function observe() {
    if (page && !document.hidden) document.querySelectorAll(selector).forEach(el => visible.observe(el))
  }

  const mounts = new MutationObserver(changes => {
    if (changes.some(change => Array.from(change.addedNodes).some(
      el => el instanceof Element && (el.matches(selector) || el.querySelector(selector)),
    ))) observe()
  })
  const main = document.querySelector('main')
  if (main) mounts.observe(main, { childList: true, subtree: true })

  function scroll() {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const view = active()
      const range = document.documentElement.scrollHeight - innerHeight
      if (!view || scrollY < 8 || range <= 0 || document.querySelector('main .loading')) return
      const depth = Math.max(1, Math.min(100, Math.floor(scrollY / range * 10) * 10))
      if (depth > view.scroll) {
        view.scroll = depth
        track('scroll_depth', { percent: depth })
        schedule()
      }
    })
  }
  function click(event: MouseEvent) {
    const target = event.target
    if (!(target instanceof Element) || !active() || target.closest('form, .visit-choice')) return
    const link = target.closest('a')
    if (link?.matches('[download][href="/resume.pdf"]')) action('cv_requested')
    else if (link?.hostname === 'wa.me') action('whatsapp_clicked')
    else if (link?.hostname === 'www.linkedin.com') action('linkedin_clicked')
    else if (link?.hostname === 'github.com') action('github_clicked')
    else if (link?.protocol === 'mailto:') action('email_clicked')
    else if (target.closest('#interface .rise') && target.closest('button, input, select, canvas, [role=button]')) action('demo_used')
    if (target.closest('.studio')) return
    const now = performance.now()
    clickCount = target === lastClick && now - clickTime < 500 ? clickCount + 1 : 1
    if (clickCount === 3) track('rapid_clicks')
    lastClick = target
    clickTime = now
  }

  function change(event: Event) {
    if (event.target instanceof Element && event.target.closest('#interface .rise')) action('demo_used')
  }
  function sent() { action('contact_sent') }
  function error(event: ErrorEvent | PromiseRejectionEvent) {
    if (errors >= 5 || !page || document.hidden) return
    errors++
    const kind = event.type === 'error' ? 'BrowserError' : 'UnhandledRejection'
    track('javascript_error', { kind, ...(event instanceof ErrorEvent && { line: event.lineno }) })
  }
  function show() {
    const now = Date.now()
    accountTime(now)
    foreground = !document.hidden
    disconnect()
    if (!foreground) flush()
    else {
      active()
      observe()
    }
  }
  function hide() {
    if (foreground) flush()
    foreground = false
  }
  function restored(event: PageTransitionEvent) {
    if (event.persisted) show()
  }
  const clock = window.setInterval(() => {
    if (!foreground || !page || stopped) return
    accountTime(Date.now())
    if (milliseconds >= 1000) flush()
  }, 20_000)
  window.addEventListener('pageshow', restored)
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('pagehide', hide)
  document.addEventListener('visibilitychange', show)
  document.addEventListener('click', click, true)
  document.addEventListener('change', change, true)
  document.addEventListener('keydown', active, true)
  document.addEventListener('stavio:contact-sent', sent)
  window.addEventListener('error', error)
  window.addEventListener('unhandledrejection', error)

  return {
    navigate(path: string) {
      if (page?.path === path) return
      if (page) flush()
      disconnect()
      cancelAnimationFrame(frame)
      frame = 0
      actions = new Set()
      countedAt = lastActive = Date.now()
      milliseconds = 0
      page = path ? { path, sections: [], scroll: 0 } : undefined
      if (!page) return
      track('$pageview')
      if (path.startsWith('/work/')) track('case_study_viewed')
      if (foreground) schedule(550)
      observe()
    },
    stop() {
      stopped = true
      locationAllowed = false
      clearTimeout(timer)
      clearInterval(clock)
      cancelAnimationFrame(frame)
      disconnect()
      mounts.disconnect()
      window.removeEventListener('pageshow', restored)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('pagehide', hide)
      document.removeEventListener('visibilitychange', show)
      document.removeEventListener('click', click, true)
      document.removeEventListener('change', change, true)
      document.removeEventListener('keydown', active, true)
      document.removeEventListener('stavio:contact-sent', sent)
      window.removeEventListener('error', error)
      window.removeEventListener('unhandledrejection', error)
      analytics?.stop()
    },
  }
}
