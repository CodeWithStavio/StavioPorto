'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { manualPlayback, registerPreview, togglePreview } from './previewPlayback'

export default function FilmPreview({
  title,
  folder,
  open,
  deferPoster = false,
}: {
  title: string
  folder: string
  open?: (time: number) => void
  deferPoster?: boolean
}) {
  const player = useRef<HTMLVideoElement>(null)
  const progress = useRef<HTMLSpanElement>(null)
  const seek = useRef<HTMLInputElement>(null)
  const clock = useRef<HTMLSpanElement>(null)
  const [poster, setPoster] = useState(!deferPoster)
  const [loaded, setLoaded] = useState(false)
  const [manual, setManual] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [canExpand, setCanExpand] = useState(false)
  const [failed, setFailed] = useState(false)
  const base = '/assets/' + folder + '/'
  useEffect(() => {
    const el = player.current!
    setCanExpand(document.fullscreenEnabled)
    const media = matchMedia(manualPlayback)
    const preference = () => setManual(media.matches)
    preference()
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setLoaded(true)
      io.disconnect()
    })
    io.observe(el)
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setPoster(true)
        near.disconnect()
      },
      { rootMargin: '90px' },
    )
    if (deferPoster) near.observe(el)
    media.addEventListener('change', preference)
    return () => {
      io.disconnect()
      near.disconnect()
      media.removeEventListener('change', preference)
    }
  }, [deferPoster])

  useEffect(() => {
    if (loaded && !failed) return registerPreview(player.current!)
  }, [loaded, failed])

  return (
    <div className="film" data-manual={(manual && !failed) || undefined}>
      <video
        ref={player}
        onPlay={() => {
          setPlaying(true)
          setStarted(true)
        }}
        onPause={() => setPlaying(false)}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        poster={poster ? base + 'still.webp' : undefined}
        onError={(e) => {
          if (e.target === e.currentTarget) setFailed(true)
        }}
        onLoadedMetadata={({ currentTarget: v }) => {
          if (seek.current) seek.current.max = String(v.duration)
        }}
        onTimeUpdate={({ currentTarget: v }) => {
          if (seek.current) seek.current.value = String(v.currentTime)
          if (clock.current)
            clock.current.textContent = '0:' + String(Math.floor(v.currentTime)).padStart(2, '0')
          if (progress.current && v.duration) {
            progress.current.style.transitionDuration = v.currentTime < 0.3 ? '0s' : ''
            progress.current.style.transform = 'scaleX(' + v.currentTime / v.duration + ')'
          }
        }}
      >
        {loaded && (
          <>
            <source src={base + 'mobile.mp4'} type="video/mp4" media="(max-width: 760px)" />
            <source src={base + 'film.mp4'} type="video/mp4" />
            <source src={base + 'mobile.mp4'} type="video/mp4" onError={() => setFailed(true)} />
          </>
        )}
      </video>
      {open ? (
        <button
          className="film-open"
          aria-label={'View ' + title + ' screens'}
          aria-haspopup="dialog"
          onClick={() => {
            const time = player.current?.currentTime ?? 0
            if (document.fullscreenElement) void document.exitFullscreen().then(() => open(time))
            else open(time)
          }}
        >
          <span className="open-label">
            <svg
              viewBox="0 0 24 24"
              width="17"
              height="17"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <rect x="6" y="3" width="15" height="14" rx="2" />
              <path d="M3 7v12q0 2 2 2h12M6 13l4-4 4 4 3-3 4 4" />
            </svg>
            View screens
          </span>
        </button>
      ) : (
        <Link
          className="film-open"
          href={'/films/' + folder}
          aria-label={'Chapters for ' + title + ' film'}
        >
          <span className="open-label">
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <rect x="2" y="4" width="20" height="16" rx="3" />
              <path d="M10 9l5 3-5 3Z" fill="currentColor" />
            </svg>
            Chapters
          </span>
        </Link>
      )}
      {!failed && (
        <div className="film-controls">
          <span className="film-time" aria-hidden="true" ref={clock}>
            0:00
          </span>
          <div className="film-scrub">
            <span className="film-track" aria-hidden="true">
              <span ref={progress} className="playhead" />
            </span>
            <input
              ref={seek}
              type="range"
              min="0"
              max="12"
              step="0.1"
              defaultValue="0"
              aria-label={'Seek ' + title + ' preview in seconds'}
              onChange={(event) => {
                const video = player.current!
                if (!video.readyState) video.load()
                video.currentTime = event.currentTarget.valueAsNumber
              }}
            />
          </div>
          <button
            className="film-toggle"
            aria-label={(playing ? 'Pause ' : started ? 'Resume ' : 'Play ') + title + ' preview'}
            onClick={() => togglePreview(player.current!)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
              <path d={playing ? 'M3 2h3.5v12H3zm6.5 0H13v12H9.5z' : 'M4 1.6v12.8L14 8z'} />
            </svg>
          </button>
          {canExpand && (
            <button
              type="button"
              className="film-expand"
              aria-label={'Fullscreen ' + title + ' preview'}
              onClick={(event) => {
                const film = event.currentTarget.closest('.film')!
                const action = document.fullscreenElement
                  ? document.exitFullscreen()
                  : film.requestFullscreen()
                action.catch(() => setCanExpand(false))
              }}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <path d="M2 7V2h5m6 0h5v5m0 6v5h-5m-6 0H2v-5" />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
