import Image from 'next/image'
import { useState } from 'react'

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const hours = ['13:00', '14:30', '16:00', '17:30']
// The same teacher takes all these classes. One slot is one 90-minute lesson.
const lessons = [
  { title: 'Conversation Club', slot: 14 },
  { title: 'IELTS Preparation', slot: 1 },
  { title: 'Academic Reading', slot: 16 },
  { title: 'Business English', slot: 10 },
  { title: 'Creative Writing', slot: 7 },
  { title: 'Speaking Skills', slot: 4 },
  { title: 'English Foundations', slot: 8 },
  { title: 'Conversation Club', slot: 3 },
  { title: 'Creative Writing', slot: 13 },
  { title: 'Speaking Skills', slot: 19 },
]
const dayOf = (slot: number) => Math.floor(slot / hours.length)
const when = (slot: number) =>
  weekdays[dayOf(slot)] + ' ' + (21 + dayOf(slot)) + ' Dec · ' + hours[slot % hours.length]

export default function TeachingSchedule() {
  const [slots, setSlots] = useState(() => lessons.map((item) => item.slot))
  const [lesson, setLesson] = useState(0)
  const [day, setDay] = useState(dayOf(lessons[0].slot))
  const [proposal, propose] = useState<number | null>(null)
  const [previous, setPrevious] = useState<number | null>(null)
  const current = slots[lesson]
  const conflict = proposal === null ? -1 : slots.indexOf(proposal)
  const canMove = proposal !== null && conflict === -1
  const title = lessons[lesson].title
  function move(slot: number) {
    if (slots.includes(slot)) return
    setSlots(slots.map((value, i) => (i === lesson ? slot : value)))
    setPrevious(previous === slot ? null : current)
    propose(null)
    setDay(dayOf(slot))
  }
  function chooseDay(d: number) {
    setDay(d)
    propose(null)
  }
  return (
    <div className="crm-stage school-stage">
      <div className="crm-bar">
        <Image
          src="/assets/ee-institution/ee-logo-horizontal.svg"
          width={113}
          height={36}
          alt="Excellent English"
        />
        <span>Teaching schedule</span>
        <span className="crm-period">21 – 25 Dec 2026</span>
      </div>
      <div className="ee-main">
        <div className="ee-request">
          <label htmlFor="ee-lesson">Reschedule a class</label>
          <div className="ee-course">
            <select
              id="ee-lesson"
              value={lesson}
              onChange={(e) => {
                const next = Number(e.target.value)
                setLesson(next)
                setPrevious(null)
                chooseDay(dayOf(slots[next]))
              }}
            >
              {lessons.map(({ title }, i) => (
                <option value={i} key={i}>
                  {title} · {when(slots[i])}
                </option>
              ))}
            </select>
            <span aria-hidden="true">{title}</span>
            <svg
              viewBox="0 0 16 16"
              width="17"
              height="17"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M2 5l6 6 6-6" />
            </svg>
          </div>
          <div className="ee-origin">
            <span>{when(current)}</span>
            <span>Leo Brooks · 90 min</span>
          </div>
        </div>
        <div className="ee-calendar" role="group" aria-label="Leo Brooks’ timetable">
          <div className="ee-week">
            <span className="ee-zone">Dubai</span>
            {weekdays.map((name, i) => (
              <div key={name}>
                <span>
                  {name} <b>{21 + i}</b>
                </span>
                <button onClick={() => chooseDay(i)} aria-pressed={day === i}>
                  {name} <b>{21 + i}</b>
                </button>
              </div>
            ))}
          </div>
          {hours.map((hour, h) => (
            <div className="ee-row" key={hour}>
              <span>{hour}</span>
              {weekdays.map((name, d) => {
                const slot = d * hours.length + h
                const index = slots.indexOf(slot)
                const original = slot === current
                const chosen = slot === proposal
                const label = index < 0 ? 'Available' : lessons[index].title
                return (
                  <button
                    key={name}
                    className={index < 0 ? 'ee-free' : original ? 'ee-current' : 'ee-busy'}
                    data-active-day={d === day}
                    aria-pressed={chosen}
                    aria-label={when(slot) + ', ' + label + (original ? ', current time' : '')}
                    onClick={() => {
                      setDay(d)
                      propose(chosen || original ? null : slot)
                    }}
                  >
                    {index >= 0 ? (
                      label
                    ) : chosen ? (
                      'Selected'
                    ) : (
                      <>
                        <span>Available</span>
                        <b aria-hidden="true">+</b>
                      </>
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
        <div className="ee-review">
          <div role="status" className={conflict >= 0 ? 'ee-conflict' : ''}>
            {proposal !== null ? (
              <>
                <strong>{when(proposal)}</strong>
                {conflict >= 0
                  ? 'Leo is teaching ' + lessons[conflict].title + '. Choose a free time.'
                  : 'Leo is available for the full 90 minutes.'}
              </>
            ) : previous !== null ? (
              <>
                <strong>Schedule updated</strong>
                {when(previous)} is now available.
              </>
            ) : (
              <>
                <strong>Choose a new time</strong>
                Select an available slot in Leo’s schedule.
              </>
            )}
          </div>
          {previous !== null && proposal === null ? (
            <button onClick={() => move(previous)}>Undo move</button>
          ) : (
            <button disabled={!canMove} onClick={() => canMove && move(proposal)}>
              Confirm move
            </button>
          )}
        </div>
      </div>
      <div className="crm-foot">
        <div className="ee-key">
          <span>Current class</span>
          <span>Busy</span>
          <span>Available</span>
        </div>
        <span>Sample schedule · Dubai time</span>
      </div>
    </div>
  )
}
