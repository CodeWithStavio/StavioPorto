export const manualPlayback =
  '(max-width: 860px), (any-pointer: coarse), (hover: none), (prefers-reduced-motion: reduce)'

const previews = new Set<HTMLVideoElement>()
const paused = new WeakSet<HTMLVideoElement>()
let chosen: { video: HTMLVideoElement; scroll: number } | null = null
let frame = 0
let preference: MediaQueryList | undefined

function playOnly(winner?: HTMLVideoElement) {
  for (const video of Array.from(previews)) {
    if (video !== winner && !video.paused) video.pause()
  }
  if (!winner || !winner.paused || paused.has(winner)) return
  winner.muted = true
  void winner.play().catch((error) => {
    // A scroll can interrupt an in-flight play request. Only block retries on real failures.
    if (error.name !== 'AbortError' && winner.paused) paused.add(winner)
  })
}

function visibleTop() {
  return document.fullscreenElement
    ? 0
    : (document.querySelector('.mast')?.getBoundingClientRect().bottom ?? 0)
}

function update() {
  const manual = preference?.matches
  if (document.hidden || document.querySelector('dialog[open]')) {
    chosen = null
    playOnly()
    return
  }

  // A tap on a phone remains in effect while the film is visible. Desktop
  // returns to following the viewport when the visitor scrolls again.
  if (!manual && chosen?.scroll !== window.scrollY) chosen = null
  let winner: HTMLVideoElement | undefined
  const topEdge = visibleTop()
  let bestRatio = 0
  let nearest = Infinity
  for (const video of Array.from(previews)) {
    if (document.fullscreenElement && !document.fullscreenElement.contains(video)) continue
    const { top, bottom, height } = video.getBoundingClientRect()
    if (!height) continue
    const ratio = (Math.min(innerHeight, bottom) - Math.max(topEdge, top)) / height
    if (ratio < 0.12) continue
    if (chosen?.video === video) {
      winner = video
      break
    }
    const distance = Math.abs(top + height / 2 - (topEdge + innerHeight) / 2)
    if (ratio > bestRatio || (ratio === bestRatio && distance < nearest)) {
      bestRatio = ratio
      nearest = distance
      winner = video
    }
  }
  if (winner !== chosen?.video) chosen = null
  // Keep the foreground film's pause meaningful even if another film is visible.
  playOnly(manual ? chosen?.video : winner)
}

function schedule() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    update()
  })
}

function preferenceChanged() {
  chosen = null
  update()
}

export function registerPreview(video: HTMLVideoElement) {
  previews.add(video)
  if (previews.size === 1) {
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    document.addEventListener('visibilitychange', update)
    document.addEventListener('fullscreenchange', update)
    document.addEventListener('gallerychange', update)
    preference = matchMedia(manualPlayback)
    preference.addEventListener('change', preferenceChanged)
  }
  schedule()
  return () => {
    video.pause()
    previews.delete(video)
    if (chosen?.video === video) chosen = null
    if (previews.size) return schedule()
    cancelAnimationFrame(frame)
    frame = 0
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    document.removeEventListener('visibilitychange', update)
    document.removeEventListener('fullscreenchange', update)
    document.removeEventListener('gallerychange', update)
    preference?.removeEventListener('change', preferenceChanged)
    preference = undefined
  }
}

export function togglePreview(video: HTMLVideoElement) {
  // A control can be visible just below the sticky header while its picture is hidden.
  if (video.paused && video.getBoundingClientRect().top < visibleTop()) {
    video.closest('.film')?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }
  chosen = { video, scroll: window.scrollY }
  if (video.paused) paused.delete(video)
  else paused.add(video)
  // Keep play() synchronous with the tap for embedded iOS browsers.
  playOnly(paused.has(video) ? undefined : video)
}
