'use client'

import { useEffect, useRef, useState } from 'react'

export default function Player({
  name,
  base,
  scenes,
  starts,
}: {
  name: string
  base: string
  scenes: string[]
  starts: number[]
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [full, setFull] = useState(false)
  const [failed, setFailed] = useState(false)
  const chapter = starts.filter((start) => time >= start).length - 1
  useEffect(() => {
    setReady(true)
    const update = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  function seek(seconds: number) {
    const player = ref.current!
    if (!player.readyState) player.load()
    player.currentTime = seconds
    setTime(seconds)
  }
  function play() {
    const player = ref.current!
    void player.play().catch((e) => {
      if (e.name !== 'AbortError') setFailed(true)
    })
  }
  function toggle() {
    const player = ref.current!
    if (!player.paused) return player.pause()
    if (player.ended || player.currentTime >= 12) seek(0)
    play()
  }
  const action = playing ? 'Pause' : time >= 12 ? 'Replay' : 'Play'
  return (
    <>
      <div className="watch-player">
        <div className="watch-picture" data-outcome={time >= 11 || undefined}>
          <video
            ref={ref}
            controls={!ready}
            playsInline
            muted
            preload="none"
            onTimeUpdate={({ currentTarget }) => setTime(currentTarget.currentTime)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setTime(12)}
            onError={() => setFailed(true)}
            aria-label={name + ' walkthrough'}
            aria-describedby="scenes"
            poster={base + 'still.webp'}
            width={1920}
            height={1080}
          >
            <source src={base + 'mobile.mp4'} type="video/mp4" media="(max-width:760px)" />
            <source src={base + 'film.mp4'} type="video/mp4" />
            <a href={base + 'film.mp4'}>Open film</a>
          </video>
          {ready && (
            <button
              className="watch-surface"
              aria-label={action + ' film'}
              tabIndex={-1}
              onClick={toggle}
              style={{ backgroundImage: 'url(' + base + 'outcome.webp)' }}
            />
          )}
        </div>
        {ready && (
          <div className="watch-controls">
            <button type="button" aria-label={action} onClick={toggle}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                aria-hidden="true"
                fill="currentColor"
              >
                <path d={playing ? 'M3 2h3.5v12H3zm6.5 0H13v12H9.5z' : 'M4 1.6v12.8L14 8z'} />
              </svg>
            </button>
            <input
              type="range"
              min="0"
              max="12"
              step="0.05"
              value={time}
              aria-label="Seek film in seconds"
              onChange={(event) => seek(event.currentTarget.valueAsNumber)}
            />
            <span>0:{String(Math.floor(time)).padStart(2, '0')} / 0:12</span>
            {document.fullscreenEnabled && (
              <button
                aria-label={full ? 'Exit fullscreen' : 'Fullscreen'}
                onClick={(event) => {
                  if (document.fullscreenElement) void document.exitFullscreen()
                  else
                    void event.currentTarget
                      .closest('.watch-player')
                      ?.requestFullscreen()
                      .catch(() => {})
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <path
                    d={
                      full
                        ? 'M7 2v5H2m11-5v5h5m-5 11v-5h5M7 18v-5H2'
                        : 'M2 7V2h5m6 0h5v5m0 6v5h-5m-6 0H2v-5'
                    }
                  />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>
      {failed && (
        <p role="status">
          Playback unavailable.{' '}
          <a className="line" href={base + 'film.mp4'}>
            Open film
          </a>
        </p>
      )}
      <ol id="scenes">
        {scenes.map((text, i) => (
          <li key={text}>
            <button
              type="button"
              aria-current={chapter === i ? 'step' : undefined}
              onClick={() => {
                seek(starts[i])
                play()
              }}
            >
              <span>0:0{starts[i].toFixed(1)}</span> {text}
            </button>
          </li>
        ))}
      </ol>
    </>
  )
}
