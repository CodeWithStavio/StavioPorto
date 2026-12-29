'use client'

import { useState, type PointerEvent } from 'react'
import { FiArrowRight, FiMinus, FiPlus, FiRotateCcw } from 'react-icons/fi'
import './session-pass.css'

const sessions = [
  {
    name: 'Morning Yoga',
    trainer: 'Sara Al-Qahtani',
    studio: 'Studio A',
    city: 'Riyadh',
    date: 'Mon 28 Dec',
    hour: '9 AM',
    price: 345,
  },
  {
    name: 'Evening Spin',
    trainer: 'Tariq Sabbagh',
    studio: 'Spin room',
    city: 'Jeddah',
    date: 'Tue 29 Dec',
    hour: '7 PM',
    price: 460,
  },
]
const extras = [
  { name: 'Protein shake', price: 173 },
  { name: 'Towel and locker kit', price: 58 },
]
const balance = 600
const format = (n: number) => (n / 100).toFixed(2)

function tilt(event: PointerEvent<HTMLDivElement>) {
  if (
    event.pointerType !== 'mouse' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return
  const stage = event.currentTarget
  const rect = stage.getBoundingClientRect()
  stage.style.setProperty('--yaw', ((event.clientX - rect.left) / rect.width - 0.5) * 16 + 'deg')
  stage.style.setProperty('--pitch', (0.5 - (event.clientY - rect.top) / rect.height) * 14 + 'deg')
}

function Pass({ index, booked, items }: { index: number; booked: boolean; items: number[] }) {
  const session = sessions[index]
  return (
    <div
      className="pass-desk"
      onPointerMove={tilt}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty('--yaw')
        e.currentTarget.style.removeProperty('--pitch')
      }}
    >
      <div
        className="member-pass"
        data-issued={booked}
        data-session={index}
        key={index + '-' + booked}
      >
        <div className="pass-print">
          <svg
            className="pass-pattern"
            viewBox="0 0 410 280"
            aria-hidden="true"
            preserveAspectRatio="xMidYMid slice"
          >
            {Array.from({ length: 46 }, (_, i) => (
              <ellipse
                key={i}
                cx={index ? 304 : 322}
                cy={index ? 137 : 132}
                rx={index ? 120 : 136}
                ry={index ? 58 + i : 39 + i * 0.9}
                transform={`rotate(${index ? i * 4 : 38 + i * 1.8} ${index ? 304 : 322} ${index ? 137 : 132})`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.15"
              />
            ))}
          </svg>
          <div className="pass-heading">
            <span className="pass-logo" role="img" aria-label="Rings" />
            <span>{booked ? 'Confirmed' : 'Preview'}</span>
          </div>
          <div>
            <div className="pass-place">
              {session.city} · {session.studio}
            </div>
            <b>
              {session.name.split(' ')[0]} <br />
              {session.name.split(' ')[1]}
            </b>
          </div>
        </div>
        <div className="pass-stub">
          <div>
            <b>{session.date}</b>
            <b>{session.hour} · 60 min</b>
          </div>
          <div>
            <span>{session.trainer}</span>
            <span>
              {items.length === 0
                ? 'Class only'
                : items.length === 2
                  ? 'Shake + kit'
                  : items[0] === 0
                    ? 'Shake'
                    : 'Kit'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Architecture() {
  const [index, setIndex] = useState(0)
  const [items, setItems] = useState<number[]>([])
  const [booked, setBooked] = useState(false)
  const session = sessions[index]
  const cost = session.price + items.reduce((sum, i) => sum + extras[i].price, 0)
  const left = balance - cost
  return (
    <div className="booking-lab">
      <Pass index={index} items={items} booked={booked} />
      <div className="booking-sheet">
        <div className="booking-wallet">
          <span>Demo wallet</span>
          <b>{format(booked ? left : balance)} credits</b>
        </div>
        {booked ? (
          <div className="booking-success" role="status">
            <h3>You’re booked.</h3>
            <p>
              {session.name} with {session.trainer} in {session.city}. Arrive at {session.studio}{' '}
              before {session.hour} on {session.date}.
            </p>
            <div className="booking-ledger">
              <span>Credits used</span>
              <b>{format(cost)}</b>
            </div>
          </div>
        ) : (
          <>
            <div className="booking-sessions" role="group" aria-label="Choose a class">
              {sessions.map((s, i) => (
                <button key={s.name} aria-pressed={i === index} onClick={() => setIndex(i)}>
                  <b>{s.name}</b>
                  <span>
                    {s.date} · {s.hour}
                  </span>
                  <span>
                    {s.city} · {format(s.price)} credits
                  </span>
                </button>
              ))}
            </div>
            <div role="group" aria-label="Optional extras" className="booking-extras">
              {extras.map(({ name, price }, i) => {
                const added = items.includes(i)
                return (
                  <button
                    key={i}
                    aria-label={(added ? 'Remove ' : 'Add ') + name.toLowerCase()}
                    aria-pressed={added}
                    onClick={() => setItems(added ? items.filter((id) => id !== i) : [...items, i])}
                  >
                    <span>{name}</span>
                    <span>+{format(price)}</span>
                    {added ? <FiMinus /> : <FiPlus />}
                  </button>
                )
              })}
            </div>
            <div className="booking-cost" aria-live="polite">
              <div className="booking-ledger">
                <span>Total incl. VAT</span>
                <strong>{format(cost)} credits</strong>
              </div>
              <div data-short={left < 0}>
                {left < 0
                  ? `Short by ${format(-left)} credits. Remove an extra to book.`
                  : `${format(left)} credits left after booking`}
              </div>
            </div>
          </>
        )}
        <button
          className="booking-commit"
          data-cancel={booked}
          disabled={left < 0}
          onClick={(e) => {
            const lab = e.currentTarget.closest('.booking-lab')
            setBooked(!booked)
            if (booked || !lab) return
            requestAnimationFrame(() => {
              const header = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0
              if (lab.getBoundingClientRect().top < header)
                lab.scrollIntoView({ block: 'start', behavior: 'instant' })
            })
          }}
        >
          {booked ? (
            <>
              Cancel and refund {format(cost)} credits <FiRotateCcw />
            </>
          ) : (
            <>
              Confirm booking <FiArrowRight />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
