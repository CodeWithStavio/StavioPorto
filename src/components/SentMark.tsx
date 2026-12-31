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
      <svg viewBox="0 0 153 124" className="still-screen" overflow="hidden">
        <image href="/assets/glass-stavio.webp" x="-8.5" y="-23" width="170" height="170" />
      </svg>
      {mode !== 'still' && <Canvas load={load} value={sentAt ?? 0} still />}
    </div>
  )
}
