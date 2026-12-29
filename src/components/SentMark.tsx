import { useEffect, useRef, useState } from 'react'
import Canvas from './spatial/Canvas'

const load = async () => (await import('@/lib/spatial/sent-mark')).sentMark

export default function SentMark({ sentAt }: { sentAt: number | null }) {
  const stage = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<'pending' | 'live' | 'still'>('pending')

  useEffect(() => {
    if (sentAt === null) return
    // A slow chunk must never replace a finished illustration with a late animation.
    const timer = window.setTimeout(() => {
      setMode(stage.current?.querySelector('canvas[data-live]') ? 'live' : 'still')
    }, 180)
    return () => window.clearTimeout(timer)
  }, [sentAt])

  return (
    <div ref={stage} className="sent-mark" data-mode={mode} aria-hidden="true">
      <svg viewBox="0 0 48 44" className="still-screen" fill="none">
        <defs>
          <linearGradient id="mark-ink" x1="0" y1="0" x2="1" y2=".6">
            <stop stopColor="#ff9b64" />
            <stop offset=".46" stopColor="#ff4920" />
            <stop offset="1" stopColor="#ce1b03" />
          </linearGradient>
        </defs>
        <g transform="translate(6 5) rotate(-4 18 16)">
          <path
            d="M9 1h26l-5 8H4L9 1ZM6 12h26l-5 8H1l5-8ZM5 23h21l-5 8H0l5-8Z"
            transform="translate(1 1.6)"
            fill="#831204"
          />
          <path
            d="M9 1h26l-5 8H4L9 1ZM6 12h26l-5 8H1l5-8ZM5 23h21l-5 8H0l5-8Z"
            fill="url(#mark-ink)"
            stroke="#ff925d"
            strokeWidth=".24"
          />
        </g>
      </svg>
      {mode !== 'still' && <Canvas load={load} value={sentAt ?? 0} still />}
    </div>
  )
}
