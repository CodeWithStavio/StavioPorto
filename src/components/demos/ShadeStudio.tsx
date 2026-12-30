import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { detectNails, finishes, prepare, shades, type Coat, type Manicure } from '@/lib/nails'

const initial: Coat = { shade: 0, finish: 0 }

export default function ShadeStudio() {
  const sample = useRef<Manicure>()
  const pending = useRef<AbortController>()
  const [hand, setHand] = useState<Manicure>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [coats, setCoats] = useState<Coat[]>([initial, initial, initial, initial])
  const [selected, select] = useState<number | null>(null)
  const [split, compare] = useState<number | null>(null)
  const painted = useRef<HTMLCanvasElement>(null)
  const before = useRef<HTMLCanvasElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const current = coats[selected ?? 0]
  const [name, , note] = shades[current.shade]
  const mixedShades = selected === null && coats.some((coat) => coat.shade !== current.shade)
  const mixedFinishes = selected === null && coats.some((coat) => coat.finish !== current.finish)
  const personal = hand && hand !== sample.current
  useEffect(() => () => pending.current?.abort(), [])
  useEffect(() => {
    if (!hand) return
    const base = before.current!
    base.width = hand.original.width
    base.height = hand.original.height
    base.getContext('2d')!.drawImage(hand.original, 0, 0)
  }, [hand])
  useEffect(() => {
    hand?.paint(painted.current!, coats)
  }, [hand, coats])

  function show(next: Manicure) {
    setHand(next)
    select(null)
    compare(null)
    setCoats(next.centres.map(() => current))
    setMessage('')
  }
  async function loadPhoto(file: File | undefined) {
    if (!file) return
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    setMessage('')
    const url = URL.createObjectURL(file)
    try {
      const photo = new window.Image()
      photo.src = url
      await photo.decode()
      if (controller.signal.aborted) return
      const mask = await detectNails(photo, controller.signal)
      if (controller.signal.aborted) return
      const next = prepare(photo, mask)
      if (next) show(next)
      else
        setMessage(
          'No nails found. Try a closer photo in daylight with your fingers slightly apart.',
        )
    } catch {
      if (!controller.signal.aborted)
        setMessage('Couldn’t read this photo. Try a clear JPG or PNG, or use the sample hand.')
    } finally {
      URL.revokeObjectURL(url)
      if (!controller.signal.aborted) setBusy(false)
    }
  }
  function change(update: Partial<Coat>) {
    setCoats((old) =>
      old.map((coat, i) => (selected === null || selected === i ? { ...coat, ...update } : coat)),
    )
  }
  function save() {
    painted.current?.toBlob(
      (blob) => {
        if (!blob) return
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = 'head2toes-manicure.jpg'
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 10000)
      },
      'image/jpeg',
      0.95,
    )
  }
  const centre = selected !== null ? hand?.centres[selected] : null
  return (
    <div className="workbench studio ph-no-capture">
      <div className="manicure">
        <div className="look-actions" role="group" aria-label="Photo tools">
          <button
            disabled={busy}
            onClick={() => input.current?.click()}
            aria-label={personal ? 'Replace photo' : 'Use my photo'}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="9" cy="9" r="2" />
              <path d="m3 18 5-4 3 2 5-6 5 5" />
            </svg>
            {personal ? 'Replace' : 'My photo'}
          </button>
          <button
            disabled={!hand}
            aria-pressed={split !== null}
            aria-label={split === null ? 'Before & after' : 'Done comparing'}
            onClick={() => compare(split === null ? 50 : null)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M12 2v20M9 5H4v14h5m6-14h5v14h-5" />
            </svg>
            {split === null ? 'Compare' : 'Done'}
          </button>
          <button disabled={!hand} aria-label="Save look" onClick={save}>
            Save
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M12 2v14m-6-6 6 6 6-6M4 16v5h16v-5" />
            </svg>
          </button>
        </div>
        <p className="hand-hint" aria-live="polite">
          {split !== null
            ? 'Drag to compare. Choose Done to edit nails.'
            : selected === null
              ? 'Tap a nail to give it its own colour.'
              : 'Editing nail ' + (selected + 1) + '. Choose a shade or finish.'}
        </p>
        <div className="hand-stage">
          <Image
            src="/assets/head2toes/hand.png"
            alt="Sample hand with four natural nails"
            width={1254}
            height={1254}
            sizes="1200px"
            quality={95}
            hidden={!!hand}
            onLoad={(e) => {
              if (sample.current) return
              const ready = prepare(e.currentTarget)
              if (!ready) return
              sample.current = ready
              setHand((old) => old ?? ready)
            }}
          />
          <div
            className="hand-photo"
            hidden={!hand}
            style={
              hand
                ? {
                    width: Math.min(1, hand.original.width / hand.original.height) * 100 + '%',
                    height: Math.min(1, hand.original.height / hand.original.width) * 100 + '%',
                  }
                : undefined
            }
          >
            <canvas ref={before} aria-hidden="true" />
            <canvas
              ref={painted}
              aria-label="Manicure preview"
              style={{ clipPath: split === null ? 'none' : 'inset(0 0 0 ' + split + '%)' }}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const i = hand?.hit(
                  (e.clientX - rect.left) / rect.width,
                  (e.clientY - rect.top) / rect.height,
                )
                if (i !== undefined && i >= 0) select(selected === i ? null : i)
              }}
            />
            {centre && split === null && (
              <span
                className="nail-target"
                style={{ left: centre.x * 100 + '%', top: centre.y * 100 + '%' }}
              />
            )}
            {split !== null && (
              <>
                <span className="compare-line" style={{ left: split + '%' }}>
                  <span>↔</span>
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={split}
                  aria-label="Original photo width"
                  onChange={(e) => compare(e.target.valueAsNumber)}
                />
              </>
            )}
          </div>
          {busy && (
            <div className="mask-progress" role="status">
              Finding nails…{' '}
              <button
                onClick={() => {
                  pending.current?.abort()
                  setBusy(false)
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="console shade-controls">
        <div aria-live="polite">
          <h3>{mixedShades ? 'Custom mix' : name}</h3>
          <p>
            {mixedShades ? new Set(coats.map((coat) => coat.shade)).size + ' shades' : note} ·{' '}
            {mixedFinishes ? 'Mixed finishes' : finishes[current.finish]}
          </p>
        </div>
        <div
          className="swatches"
          role="group"
          aria-label="Choose a shade"
          onKeyDown={(e) => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
            e.preventDefault()
            const i =
              (current.shade + (e.key === 'ArrowRight' ? 1 : -1) + shades.length) % shades.length
            e.currentTarget.querySelectorAll('button')[i].focus()
            change({ shade: i })
          }}
        >
          {shades.map(([label], i) => (
            <button
              key={label}
              aria-label={label}
              title={label}
              aria-pressed={!mixedShades && i === current.shade}
              onClick={() => change({ shade: i })}
            >
              <Image
                unoptimized
                src={'/assets/head2toes/shades/' + i + '.webp'}
                width={800}
                height={800}
                alt=""
              />
            </button>
          ))}
        </div>
        <div className="coat-options" role="group" aria-label="Finish">
          {finishes.map((finish, i) => (
            <button
              key={finish}
              aria-pressed={!mixedFinishes && i === current.finish}
              onClick={() => change({ finish: i })}
            >
              {finish}
            </button>
          ))}
        </div>
        <div className="nail-options" role="group" aria-label="Apply to">
          <button aria-pressed={selected === null} onClick={() => select(null)}>
            All nails
          </button>
          {coats.map((coat, i) => (
            <button
              key={i}
              aria-label={'Nail ' + (i + 1)}
              aria-pressed={selected === i}
              onClick={() => select(i)}
            >
              <i style={{ backgroundColor: shades[coat.shade][1] }} />
              {i + 1}
            </button>
          ))}
        </div>
        <input
          ref={input}
          hidden
          type="file"
          accept="image/*"
          aria-label="Hand photo"
          onChange={(e) => {
            void loadPhoto(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        {personal && (
          <button
            className="return-sample"
            disabled={busy || !sample.current}
            onClick={() => sample.current && show(sample.current)}
          >
            Use sample hand
          </button>
        )}
        <small role="status">{message || 'Colours are approximate.'}</small>
      </div>
    </div>
  )
}
