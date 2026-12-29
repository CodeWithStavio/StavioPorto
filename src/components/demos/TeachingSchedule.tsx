import Image from 'next/image'
import { useState } from 'react'
import { FiCalendar, FiCheck, FiClock, FiChevronDown, FiCornerUpLeft, FiPlus } from 'react-icons/fi'
import './ee-workspace.css'

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu']
const hours = ['14:00', '16:00', '18:00']
const courses = {
  vip: { title: 'VIP English', student: 'Ahmed Khalifa', taught: 3 },
  business: { title: 'Business English', student: 'Maya Salem', taught: 9 },
  ielts: { title: 'IELTS prep', student: 'Daniel Lee', taught: 12 },
  speaking: { title: 'Conversation', student: 'Nina Ali', taught: 6 },
}

type Lesson = { course: keyof typeof courses; topic: string; slot: number; attended: boolean }
const week: Lesson[] = [
  { course: 'vip', topic: 'Talking about past events', slot: 0, attended: false },
  { course: 'vip', topic: 'Describing daily routines', slot: 8, attended: false },
  { course: 'vip', topic: 'Planning a trip', slot: 13, attended: false },
  { course: 'business', topic: 'Negotiating a contract', slot: 7, attended: false },
  { course: 'business', topic: 'Handling objections', slot: 2, attended: false },
  { course: 'ielts', topic: 'Reading for detail', slot: 4, attended: false },
  { course: 'ielts', topic: 'Evaluating an argument', slot: 12, attended: false },
  { course: 'speaking', topic: 'Giving directions', slot: 3, attended: false },
  { course: 'speaking', topic: 'Asking for advice', slot: 11, attended: false },
]
const dayOf = (slot: number) => Math.floor(slot / hours.length)
const when = (slot: number) =>
  weekdays[dayOf(slot)] + ' ' + (27 + dayOf(slot)) + ' Dec · ' + hours[slot % hours.length]

type Action =
  | { mode: 'view' }
  | { mode: 'move'; target: number | null }
  | { mode: 'moved'; from: number; index: number }

export default function TeachingSchedule() {
  const [lessons, setLessons] = useState(week)
  const [selected, setSelected] = useState(0)
  const [day, setDay] = useState(0)
  const [action, setAction] = useState<Action>({ mode: 'view' })
  const lesson = lessons[selected]
  const course = courses[lesson.course]
  const taught =
    course.taught + 1.5 * lessons.filter((l) => l.course === lesson.course && l.attended).length
  const moving = action.mode === 'move'
  const target = moving ? action.target : null
  const emptyDay = !moving && !lessons.some((l) => dayOf(l.slot) === day)
  const conflict = lessons.find((l) => l.slot === target)

  function inspect(index: number) {
    setSelected(index)
    setDay(dayOf(lessons[index].slot))
    setAction({ mode: 'view' })
  }

  function chooseDay(nextDay: number) {
    if (nextDay === day) return
    setDay(nextDay)
    if (moving) setAction({ mode: 'move', target: null })
    else {
      const first = lessons
        .filter((l) => dayOf(l.slot) === nextDay)
        .sort((a, b) => a.slot - b.slot)[0]
      if (first) setSelected(lessons.indexOf(first))
    }
  }

  function propose(slot: number) {
    setDay(dayOf(slot))
    setAction({ mode: 'move', target: slot })
  }

  function suggest() {
    const from = target ?? lesson.slot
    const minutes = (slot: number) => dayOf(slot) * 24 * 60 + (slot % hours.length) * 120
    const distance = (slot: number) => Math.abs(minutes(slot) - minutes(from))
    const openings = Array.from({ length: weekdays.length * hours.length }, (_, i) => i).filter(
      (slot) => !lessons.some((l) => l.slot === slot),
    )
    propose(openings.sort((a, b) => distance(a) - distance(b))[0])
  }

  function update(changes: Partial<Lesson>, next: Action, index = selected) {
    setSelected(index)
    setLessons(lessons.map((item, i) => (i === index ? { ...item, ...changes } : item)))
    setDay(dayOf(changes.slot ?? lessons[index].slot))
    setAction(next)
  }

  return (
    <div className="school-stage ee-board">
      <div className="ee-brand">
        <Image
          src="/assets/ee-institution/ee-logo-horizontal.svg"
          width={113}
          height={36}
          alt="Excellent English"
        />
        <strong>Teaching schedule</strong>
        <span>Michael Harris</span>
      </div>
      <div className="ee-desk">
        <div className="ee-planner" role="group" aria-label="Michael Harris’ timetable">
          <div className="ee-month">
            <strong>27–31 December 2026</strong>
            <span>Dubai time</span>
          </div>
          <div className="ee-days">
            {weekdays.map((name, d) => (
              <div key={name}>
                <span>
                  {name} <b>{27 + d}</b>
                </span>
                <button aria-pressed={d === day} onClick={() => chooseDay(d)}>
                  {name} <b>{27 + d}</b>
                </button>
              </div>
            ))}
          </div>
          {hours.map((hour, h) => (
            <div className="ee-slots" key={hour}>
              <span>{hour}</span>
              {weekdays.map((name, d) => {
                const slot = d * hours.length + h
                const index = lessons.findIndex((l) => l.slot === slot)
                const event = lessons[index]
                const info = event && courses[event.course]
                const current = index === selected
                const proposed = target === slot
                return (
                  <button
                    key={name}
                    data-day={d === day}
                    data-course={event?.course}
                    data-state={
                      current
                        ? 'current'
                        : proposed
                          ? conflict
                            ? 'conflict'
                            : 'proposed'
                          : undefined
                    }
                    disabled={(emptyDay || lesson.attended) && !event}
                    aria-pressed={moving ? proposed : current}
                    aria-label={
                      when(slot) +
                      ', ' +
                      (info
                        ? info.title + ', ' + info.student + (event.attended ? ', attended' : '')
                        : 'Available')
                    }
                    onClick={() => {
                      if (current || (event && !moving)) inspect(index)
                      else propose(slot)
                    }}
                  >
                    {event ? (
                      <>
                        <b>{info.title}</b>
                        <span>{info.student}</span>
                        {event.attended && (
                          <small>
                            <FiCheck />
                            Attended
                          </small>
                        )}
                      </>
                    ) : proposed ? (
                      <b>New time</b>
                    ) : (
                      <>
                        <FiPlus />
                        <span>Open</span>
                      </>
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
        <div className="ee-inspector">
          {emptyDay ? (
            <div className="ee-topic">
              No lessons on {weekdays[day]} {27 + day} Dec
            </div>
          ) : (
            <>
              <label className="ee-switch">
                <span>{course.student}</span>
                <FiChevronDown />
                <select
                  aria-label="Select a lesson"
                  value={selected}
                  onChange={(e) => inspect(Number(e.target.value))}
                >
                  {lessons.map(({ slot, course }, i) => (
                    <option key={i} value={i}>
                      {courses[course].student} · {when(slot)}
                    </option>
                  ))}
                </select>
              </label>
              <div className="ee-topic" key={selected}>
                {lesson.topic}
              </div>
              <div className="ee-origin">
                <FiClock />
                {when(lesson.slot)} · 90 min
              </div>
            </>
          )}
          {moving ? (
            <>
              <div role="status" className="ee-target" data-conflict={!!conflict}>
                <strong>{target === null ? 'Choose a new time' : when(target)}</strong>
                {conflict
                  ? 'Michael is teaching ' + courses[conflict.course].title + '.'
                  : target === null
                    ? 'Pick an opening on the calendar.'
                    : 'Michael is free for this lesson.'}
              </div>
              {(target === null || conflict) && (
                <button className="ee-suggest" onClick={suggest}>
                  Find nearest opening
                </button>
              )}
              <div className="ee-commands">
                <button
                  disabled={target === null || !!conflict}
                  onClick={() =>
                    target !== null &&
                    !conflict &&
                    update({ slot: target }, { mode: 'moved', from: lesson.slot, index: selected })
                  }
                >
                  Confirm move
                </button>
                <button onClick={() => inspect(selected)}>Cancel</button>
              </div>
            </>
          ) : (
            <>
              {!emptyDay && (
                <div className="lesson-hours" aria-live="polite">
                  <strong>{30 - taught} hours left</strong>
                  <div className="ee-meter">
                    <i style={{ transform: 'scaleX(' + taught / 30 + ')' }} />
                  </div>
                  <div>{taught} of 30 hours taught</div>
                </div>
              )}
              <div role="status" className="ee-feedback">
                {action.mode === 'moved' ? (
                  <>
                    <span>Schedule updated · {when(lessons[action.index].slot)}</span>
                    <button
                      onClick={() => update({ slot: action.from }, { mode: 'view' }, action.index)}
                    >
                      <FiCornerUpLeft />
                      Undo move
                    </button>
                  </>
                ) : (
                  !emptyDay &&
                  lesson.attended && (
                    <span>
                      <FiCheck />
                      Attended · 1.5 hours recorded
                    </span>
                  )
                )}
              </div>
              {!emptyDay && (
                <div className="ee-commands">
                  <button onClick={() => update({ attended: !lesson.attended }, { mode: 'view' })}>
                    {lesson.attended ? (
                      <>
                        <FiCornerUpLeft />
                        Undo attendance
                      </>
                    ) : (
                      <>
                        <FiCheck />
                        Mark attended
                      </>
                    )}
                  </button>
                  {!lesson.attended && (
                    <button onClick={() => setAction({ mode: 'move', target: null })}>
                      <FiCalendar />
                      Reschedule a class
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
