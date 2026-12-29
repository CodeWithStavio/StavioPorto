'use client'
import { useEffect, useRef, useState } from 'react'
import type { Studio, Exhibit, mount } from '@/lib/spatial/stage'
import './canvas.css'

type Props = {
  load: () => Promise<(studio: Studio) => Exhibit>
  value: number
  focus?: number
  still?: boolean
}

// Keep the HTML fallback until the first frame. The parent supplies a stable loader.
export default function Canvas({ load, value, focus = -1, still = false }: Props) {
  const element = useRef<HTMLCanvasElement>(null)
  const model = useRef<ReturnType<typeof mount>>()
  const [live, setLive] = useState(false)
  useEffect(() => {
    const canvas = element.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false,
      generation = 0,
      lost = false
    function stop() {
      generation++
      model.current?.dispose()
      model.current = undefined
      setLive(false)
    }
    async function sync() {
      stop()
      if (!visible || lost || (still && motion.matches)) return
      const token = generation
      try {
        if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) return
        const [{ mount }, make] = await Promise.all([import('@/lib/spatial/stage'), load()])
        if (generation !== token) return
        model.current = mount(canvas, make, () => setLive(true))
        model.current.update(Number(canvas.dataset.value), Number(canvas.dataset.focus))
      } catch {
        if (generation === token) stop()
      }
    }
    function onLoss() {
      lost = true
      stop()
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        void sync()
      },
      { rootMargin: '120px' },
    )
    io.observe(canvas)
    motion.addEventListener('change', sync)
    canvas.addEventListener('webglcontextlost', onLoss)
    return () => {
      io.disconnect()
      motion.removeEventListener('change', sync)
      canvas.removeEventListener('webglcontextlost', onLoss)
      stop()
    }
  }, [load, still])
  useEffect(() => model.current?.update(value, focus), [value, focus])
  return (
    <canvas
      aria-hidden="true"
      ref={element}
      data-value={value}
      data-focus={focus}
      data-live={live || undefined}
      className="spatial-canvas"
    />
  )
}
