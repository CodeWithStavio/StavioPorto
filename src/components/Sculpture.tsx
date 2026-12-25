'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { sculpture } from '@/lib/sculpture'

export default function Sculpture({ index }: { index: number }) {
  const [live, setLive] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const update = useRef<() => void>()
  useEffect(() => {
    const host = ref.current!
    const canvas = host.querySelector('canvas')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let reduceMotion = reduced.matches
    let model: ReturnType<typeof sculpture> | undefined
    let visible = false,
      started = false,
      disposed = false,
      frame = 0,
      last = 0
    let pitch = 0,
      yaw = 0,
      x = 0,
      y = 0,
      roll = 0
    let changing = false,
      painted = false
    const active = () => Number(host.dataset.form)
    function paint(time: number) {
      frame = 0
      if (!model || !visible || document.hidden || reduceMotion) return
      const ease = 1 - Math.exp(-Math.min(32, time - last) / 110)
      last = time
      if (changing) changing = model.shape(active(), ease) > 0.001
      pitch += (x - pitch) * ease
      yaw += (y - yaw) * ease
      roll *= 1 - ease
      model.draw(
        Math.min(520, Math.round(host.clientWidth * Math.min(devicePixelRatio, 2))),
        pitch,
        yaw,
        roll,
      )
      if (!painted) {
        painted = true
        setLive(true)
      }
      if (changing || Math.abs(x - pitch) + Math.abs(y - yaw) + Math.abs(roll) > 0.001) request()
    }
    function request() {
      if (!frame && !disposed && visible && !reduceMotion && model)
        frame = requestAnimationFrame(paint)
    }
    function fallback() {
      painted = false
      if (!disposed) setLive(false)
      model?.dispose()
      model = undefined
    }
    async function start() {
      if (started || reduceMotion || !visible) return
      started = true
      try {
        const { sculpture } = await import('@/lib/sculpture')
        if (disposed || reduceMotion || model) return
        model = sculpture(canvas)
        model.shape(active())
        if (!roll) roll = -0.5
        request()
      } catch {
        fallback()
      }
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== 'mouse') return
      const rect = host.getBoundingClientRect()
      x = ((e.clientY - rect.top) / rect.height - 0.5) * 1.6
      y = ((e.clientX - rect.left) / rect.width - 0.5) * 1.6
      void start()
      request()
    }
    function reset() {
      x = y = 0
      request()
    }
    function spin() {
      void start()
      roll -= 1.8
      request()
    }
    function preference(event: MediaQueryListEvent) {
      reduceMotion = event.matches
      if (reduceMotion) {
        fallback()
        started = false
      }
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      request()
    })
    io.observe(host)
    const resize = new ResizeObserver(request)
    resize.observe(host)
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', reset)
    host.addEventListener('pointerdown', spin)
    canvas.addEventListener('webglcontextlost', fallback)
    document.addEventListener('visibilitychange', request)
    reduced.addEventListener('change', preference)
    update.current = () => {
      changing = true
      if (matchMedia('(hover: hover)').matches) void start()
      request()
    }
    return () => {
      disposed = true
      update.current = undefined
      cancelAnimationFrame(frame)
      io.disconnect()
      resize.disconnect()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', reset)
      host.removeEventListener('pointerdown', spin)
      canvas.removeEventListener('webglcontextlost', fallback)
      document.removeEventListener('visibilitychange', request)
      reduced.removeEventListener('change', preference)
      fallback()
    }
  }, [])
  useEffect(() => update.current?.(), [index])
  return (
    <div
      className="sculpture"
      data-live={live || undefined}
      data-form={index}
      ref={ref}
      aria-hidden="true"
    >
      {!live && (
        <Image
          alt=""
          width={400}
          height={400}
          unoptimized
          src={'/assets/form-' + index + '.webp'}
        />
      )}
      <canvas />
    </div>
  )
}
