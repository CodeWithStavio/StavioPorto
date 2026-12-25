'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import Image from 'next/image'
import { Arrow } from './Shared'

const booking = [
  [
    'Experience',
    'Before confirming Yoga Flow, a member can check the studio, add extras and see the cost in credits.',
  ],
  [
    'Mobile interface',
    'The app needs to keep the selected session in view while it waits for confirmation. A second tap should never make a second booking.',
  ],
  [
    'Services',
    'The booking service checks membership and capacity. A full session needs a clear response so the member can pick another time.',
  ],
  [
    'Data',
    'A seat and a credit balance change together. I’d record both changes in one transaction so a failed booking leaves both untouched.',
  ],
  [
    'Integrations',
    'Check-in connects the booking to the gym. QR and NFC give members two ways to identify themselves at the door.',
  ],
  [
    'Testing',
    'I use Jest and Playwright to check the behavior of a feature across services and screens. A class with one remaining seat is a useful test case.',
  ],
  [
    'Delivery',
    'Server changes and store releases move at different speeds. Older app versions still need to book classes during a rollout.',
  ],
]
export default function Architecture() {
  const mount = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const interacted = useRef(false)
  const [ready, setReady] = useState(false)
  const reduce = useReducedMotion()
  const select = useRef<(i: number) => void>()
  const choose = useCallback((i: number) => {
    interacted.current = true
    setIndex(i)
    select.current?.(i)
  }, [])
  useEffect(() => {
    const host = mount.current!
    let gone = false,
      dispose: (() => void) | undefined
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        import('@/lib/device')
          .then(({ device }) => {
            if (gone) return
            const scene = device(host, !!reduce, () => setReady(false), choose)
            select.current = scene.select
            dispose = scene.dispose
            if (interacted.current) scene.select(Number(host.dataset.index))
            setReady(true)
          })
          .catch(() => {
            if (!gone) setReady(false)
          })
      },
      { rootMargin: '250px' },
    )
    io.observe(host)
    return () => {
      gone = true
      io.disconnect()
      dispose?.()
      select.current = undefined
    }
  }, [reduce, choose])
  return (
    <Layers index={index} choose={choose} layers={booking}>
      <div className="device" data-index={index} ref={mount} aria-hidden="true">
        {!ready && (
          <Image
            src="/assets/rings/iphone/book.webp"
            width={994}
            height={2050}
            unoptimized
            alt=""
          />
        )}
      </div>
    </Layers>
  )
}

export function Layers({
  index,
  choose,
  layers,
  children,
  className = '',
}: {
  index: number
  choose: (index: number) => void
  layers: string[][]
  children: React.ReactNode
  className?: string
}) {
  const stage = useRef<HTMLDivElement>(null)

  function chooseFromStage(i: number) {
    choose(i)
    const element = stage.current
    if (!element || !window.matchMedia('(max-width: 700px)').matches) return
    const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0
    if (element.getBoundingClientRect().top < headerBottom) {
      element.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }

  return (
    <div className="breakdown">
      <div className={'device-stage ' + className} ref={stage}>
        {children}
        <div className="layer-switch">
          <span className="layer-current" aria-live="polite">
            <small>
              0{index + 1} / 0{layers.length}
            </small>{' '}
            {layers[index][0]}
          </span>
          <button
            aria-label="Previous layer"
            onClick={() => chooseFromStage((index + layers.length - 1) % layers.length)}
          >
            <Arrow dir="left" />
          </button>
          <select
            className="layer-picker"
            aria-label="Booking layer"
            value={index}
            onChange={(event) => chooseFromStage(Number(event.target.value))}
          >
            {layers.map(([label], i) => (
              <option key={label} value={i}>
                {i + 1} / {layers.length} · {label}
              </option>
            ))}
          </select>
          <button aria-label="Next layer" onClick={() => chooseFromStage((index + 1) % layers.length)}>
            <Arrow dir="right" />
          </button>
        </div>
      </div>
      <div className="layers">
        {layers.map(([title, text], i) => (
          <div key={title}>
            <button
              onClick={() => choose(i)}
              aria-expanded={index === i}
              aria-controls={'layer-' + i}
            >
              <small>0{i + 1}</small>
              {title}
              <span aria-hidden="true">{index === i ? '●' : '+'}</span>
            </button>
            <p hidden={index !== i} id={'layer-' + i} className="rise">
              {text}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
