import { useId, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import './gym-studio.css'

// Sample daily entries in halalas, before VAT.
const entries = [
  { day: 'Fri', gym: 122000, rings: 24000, cost: 22400, category: 'Marketing' },
  { day: 'Sat', gym: 77160, rings: 33840, cost: 20300, category: 'Other' },
  { day: 'Sun', gym: 161080, rings: 25920, cost: 15200, category: 'Utilities' },
  { day: 'Mon', gym: 200000, rings: 0, cost: 0, category: '' },
  { day: 'Tue', gym: 107000, rings: 0, cost: 0, category: '' },
  { day: 'Wed', gym: 9717, rings: 0, cost: 0, category: '' },
  { day: 'Thu', gym: 0, rings: 0, cost: 0, category: '' },
].map((row, i) => ({
  ...row,
  date: 18 + i,
  revenue: row.gym + row.rings,
  profit: row.gym + row.rings - row.cost,
}))
const metrics = { profit: 'Net profit', revenue: 'Revenue', cost: 'Expenses' }
type Metric = keyof typeof metrics
const amount = new Intl.NumberFormat('en-GB', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const money = (n: number) => amount.format(n / 100)
const dateLabel = (index: number) =>
  index < 0 ? 'Full week' : entries[index].day + ' ' + entries[index].date + ' Dec'

function dailyExport(rows: typeof entries) {
  const csv = [
    'Date,Gym sales (SAR),Rings earnings (SAR),Revenue (SAR),Category,Expenses (SAR),Net profit (SAR)',
    ...rows.map(({ date, gym, rings, revenue, category, cost, profit }) =>
      ['2026-12-' + date, gym, rings, revenue, category, cost, profit]
        .map((cell) => (typeof cell === 'number' ? (cell / 100).toFixed(2) : cell))
        .join(','),
    ),
  ].join('\r\n')
  return 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
}

function Trend({
  metric,
  day,
  select,
}: {
  metric: Metric
  day: number
  select: (i: number) => void
}) {
  const gesture = useRef({ x: 0, dragged: false })
  const gradient = useId()
  const reduced = useReducedMotion()
  const max = metric === 'cost' ? 24000 : 200000
  const points = entries.map((entry, i) => ({ x: i * 100, y: 200 - (entry[metric] / max) * 200 }))
  // Horizontal tangents at each observation keep the trace inside its actual range.
  const path = points
    .map(({ x, y }, i) =>
      i === 0 ? 'M0 ' + y : `C${x - 60} ${points[i - 1].y} ${x - 40} ${y} ${x} ${y}`,
    )
    .join(' ')
  const transition = { duration: reduced ? 0 : 0.32, ease: 'easeOut' as const }
  return (
    <div className="pnl-trend" role="group" aria-label="Daily figures in SAR">
      <div className="pnl-scale" aria-hidden="true">
        {[1, 0.75, 0.5, 0.25, 0].map((f) => (
          <span key={f}>{((max * f) / 100).toLocaleString('en-GB')}</span>
        ))}
      </div>
      <div className="pnl-plot">
        <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#ff4036" stopOpacity=".4" />
              <stop offset="1" stopColor="#ff4036" stopOpacity=".02" />
            </linearGradient>
          </defs>
          <motion.path
            initial={false}
            animate={{ d: path + ' V200 H0 Z' }}
            transition={transition}
            fill={'url(#' + gradient + ')'}
          />
          <motion.path
            initial={false}
            animate={{ d: path }}
            transition={transition}
            stroke="#ff574e"
            strokeWidth="2.5"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <div className="pnl-days">
        {entries.map((row, i) => (
          <button
            key={row.day}
            aria-pressed={day === i}
            aria-label={dateLabel(i) + ', ' + metrics[metric] + ' SAR ' + money(row[metric])}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return
              gesture.current = { x: event.clientX, dragged: false }
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={(event) => {
              const button = event.currentTarget
              if (!button.hasPointerCapture(event.pointerId)) return
              const drag = gesture.current
              if (!drag.dragged && Math.abs(event.clientX - drag.x) < 8) return
              drag.dragged = true
              const { left, width } = button.parentElement!.getBoundingClientRect()
              const next = Math.floor(((event.clientX - left) * entries.length) / width)
              select(Math.max(0, Math.min(entries.length - 1, next)))
            }}
            onClick={(event) => {
              if (event.detail === 0 || !gesture.current.dragged) select(day === i ? -1 : i)
            }}
          >
            <span className="pnl-marker" style={{ top: points[i].y / 2 + '%' }} />
            <span className="pnl-date">{row.date}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function ProfitReport() {
  const [day, select] = useState(-1)
  const [metric, setMetric] = useState<Metric>('profit')
  const rows = day < 0 ? entries : [entries[day]]
  const total = (key: Metric | 'gym' | 'rings') => rows.reduce((v, row) => v + row[key], 0)
  const margin = total('revenue')
    ? ((total('profit') / total('revenue')) * 100).toFixed(1) + '%'
    : '—'
  return (
    <div className="crm-stage gym-stage">
      <div className="crm-bar">
        <span className="rings-sign" role="img" aria-label="Rings" />
        <span>Olaya branch</span>
        <span className="crm-period">18 – 24 Dec 2026</span>
        <a
          href={dailyExport(rows)}
          download={'rings-olaya-' + (day < 0 ? 'week' : entries[day].date) + '-dec-2026.csv'}
          aria-label={'Export ' + dateLabel(day) + ' CSV'}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M10 1v12m-5-5 5 5 5-5M2 12v5h16v-5" />
          </svg>
          <span>Export </span>CSV
        </a>
      </div>
      <div className="pnl-main">
        <section className="pnl-figure" aria-label="Profit and loss">
          <div className="pnl-metrics" role="group" aria-label="Chart metric">
            {(Object.keys(metrics) as Metric[]).map((key) => (
              <button key={key} aria-pressed={metric === key} onClick={() => setMetric(key)}>
                {metrics[key]}
              </button>
            ))}
          </div>
          <div className="pnl-value">
            <output aria-label={metrics[metric]}>
              <small>SAR</small> {money(total(metric))}
            </output>
            <div className="pnl-date-filter">
              {day >= 0 && <span>{dateLabel(day)}</span>}
              <button disabled={day < 0} onClick={() => select(-1)} aria-label="Show full week">
                Full week
              </button>
            </div>
          </div>
          <Trend metric={metric} day={day} select={select} />
        </section>
        <section className="pnl-ledger" aria-label="Income statement">
          <div className="pnl-ledger-title">
            <h3>Profit and loss</h3>
            <span>SAR</span>
          </div>
          <dl>
            <div className="pnl-subtotal">
              <dt>Revenue</dt>
              <dd>{money(total('revenue'))}</dd>
            </div>
            <div>
              <dt>Gym sales</dt>
              <dd>{money(total('gym'))}</dd>
            </div>
            <div>
              <dt>Rings earnings</dt>
              <dd>{money(total('rings'))}</dd>
            </div>
            <div className="pnl-subtotal">
              <dt>Expenses</dt>
              <dd>{money(total('cost'))}</dd>
            </div>
            {rows
              .filter((r) => r.cost)
              .map((r) => (
                <div key={r.category}>
                  <dt>{r.category}</dt>
                  <dd>{money(r.cost)}</dd>
                </div>
              ))}
            {!total('cost') && (
              <div>
                <dt>No expenses recorded</dt>
                <dd>—</dd>
              </div>
            )}
          </dl>
          <dl className="pnl-totals">
            <div>
              <dt>Net profit</dt>
              <dd>{money(total('profit'))}</dd>
            </div>
            <div>
              <dt>Profit margin</dt>
              <dd>{margin}</dd>
            </div>
          </dl>
        </section>
      </div>
      <div className="crm-foot">
        <span>Select a date or drag across the chart.</span>
        <span>Sample data · Before VAT</span>
      </div>
    </div>
  )
}

// The planner uses the CRM's December booking totals as a sample week.
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const hours = ['6 AM', '7 AM', '10 AM']
const studios = [
  { name: 'Studio A', capacity: 8 },
  { name: 'Studio B', capacity: 12 },
  { name: 'Studio C', capacity: 16 },
] as const
const slots = [
  { day: 0, hour: 2, count: 6 },
  { day: 1, hour: 1, count: 6 },
  { day: 2, hour: 2, count: 6 },
  { day: 3, hour: 1, count: 8 },
  { day: 4, hour: 1, count: 10 },
  { day: 4, hour: 2, count: 6 },
  { day: 6, hour: 0, count: 14 },
]
type Slot = (typeof slots)[number]
const bookings = (rows: Slot[]) => rows.reduce((sum, slot) => sum + slot.count, 0)
const total = bookings(slots)
const daily = weekdays.map((_, day) => bookings(slots.filter((slot) => slot.day === day)))
const busiest = daily.indexOf(Math.max(...daily))
const peak = (hour: number) =>
  slots.filter((slot) => hour < 0 || slot.hour === hour).sort((a, b) => b.count - a.count)[0]
const maxCount = peak(-1).count
const slotId = (slot: Slot) => slot.day * hours.length + slot.hour

function Demand({ visible }: { visible: boolean }) {
  const [selection, select] = useState(() => ({ hour: -1, slot: peak(-1) }))
  const [rooms, setRooms] = useState<Record<number, (typeof studios)[number]>>({})
  const roomGroup = useRef<HTMLDivElement>(null)
  if (!visible) return null
  const { hour, slot } = selection
  const room = (entry: Slot) => rooms[slotId(entry)] ?? studios[0]
  const capacity = room(slot).capacity
  const overflow = (entry: Slot) => Math.max(0, entry.count - room(entry).capacity)
  const waiting = slots.reduce((sum, entry) => sum + overflow(entry), 0)
  const next = slots.find((entry) => entry !== slot && overflow(entry) > 0)
  const period = hour < 0 ? daily[busiest] : bookings(slots.filter((s) => s.hour === hour))
  const choose = (entry: Slot) => select({ hour: hour === entry.hour ? hour : -1, slot: entry })
  const open = capacity - slot.count

  return (
    <div className="gym-stage crm-stage rg-plan">
      <div className="rg-toolbar">
        <span className="rings-sign" role="img" aria-label="Rings" />
        <span>Riyadh</span>
        <span className="rg-plan-total" role="status">
          <b>
            {total - waiting} / {total}
          </b>{' '}
          places filled
        </span>
      </div>
      <div className="rg-body">
        <section className="rg-grid" aria-label="Booking demand">
          <div className="rg-title">
            <h3>Bookings</h3>
            <span className="demand-result" role="status">
              {hour < 0 ? 'Busiest · ' + weekdays[busiest].slice(0, 3) : hours[hour]} ·{' '}
              <b>
                {period} / {total}
              </b>
            </span>
          </div>
          <div className="rg-hours" role="group" aria-label="Class start time">
            {['All day', ...hours].map((label, i) => (
              <button
                key={label}
                aria-pressed={hour === i - 1}
                onClick={() => select({ hour: i - 1, slot: peak(i - 1) })}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="rg-schedule" role="group" aria-label="Select a class">
            <div className="rg-row" aria-hidden="true">
              <span />
              {weekdays.map((day) => (
                <span key={day}>{day.slice(0, 3)}</span>
              ))}
            </div>
            {hours.map((time, i) => (
              <div key={time} className="rg-row" data-muted={hour >= 0 && i !== hour}>
                <span>{time}</span>
                {weekdays.map((day, d) => {
                  const entry = slots.find((s) => s.day === d && s.hour === i)
                  return entry ? (
                    <button
                      key={day}
                      aria-label={day + ', ' + time + ', ' + entry.count + ' bookings'}
                      aria-pressed={slot === entry}
                      title={
                        overflow(entry) ? overflow(entry) + ' waitlisted' : 'All bookings covered'
                      }
                      data-waiting={overflow(entry) > 0}
                      style={{ '--intensity': entry.count / maxCount } as React.CSSProperties}
                      onClick={() => choose(entry)}
                    >
                      {entry.count}
                    </button>
                  ) : (
                    <span key={day} aria-hidden="true">
                      ·
                    </span>
                  )
                })}
              </div>
            ))}
          </div>
          <div className="rg-key">
            <span>Bookings</span>
            <span>Waitlist</span>
            <span>Selected</span>
          </div>
        </section>
        <section className="rg-floor" aria-label="Assign a studio">
          <div className="rg-title">
            <h3>
              {weekdays[slot.day]} · {hours[slot.hour]}
            </h3>
            <span className="rg-status" data-full={open < 0} role="status">
              {open < 0 ? -open + ' waitlisted' : open > 0 ? open + ' open' : 'Full'}
            </span>
          </div>
          <div className="rg-rooms" ref={roomGroup} role="group" aria-label="Studio capacity">
            {studios.map((r) => (
              <button
                key={r.name}
                aria-pressed={room(slot) === r}
                aria-label={r.name + ', ' + r.capacity + ' places'}
                onClick={() => setRooms({ ...rooms, [slotId(slot)]: r })}
              >
                <b>{r.name}</b>
                {r.capacity} places
              </button>
            ))}
          </div>
          <div className="rg-mats" aria-hidden="true">
            {Array.from({ length: 16 }, (_, i) => (
              <span
                key={i}
                data-mat={
                  i < slot.count
                    ? i < capacity
                      ? 'filled'
                      : 'waiting'
                    : i < capacity
                      ? 'open'
                      : 'off'
                }
              >
                {i + 1}
              </span>
            ))}
          </div>
          <div className="rg-summary">
            <span role="status">
              {Math.min(slot.count, capacity)} of {slot.count} booked
            </span>
            {next ? (
              <button
                onClick={() => {
                  choose(next)
                  roomGroup.current?.querySelector('button')?.focus({ preventScroll: true })
                }}
              >
                Next waitlist <span aria-hidden="true">→</span>
              </button>
            ) : (
              <span>{waiting ? 'Choose a larger studio' : 'No waitlists left'}</span>
            )}
          </div>
        </section>
      </div>
      <div className="crm-foot">
        Sample week based on December 2026 bookings. Studio changes stay in this demo.
      </div>
    </div>
  )
}

export default function GymReport() {
  const [finance, setFinance] = useState(false)
  return (
    <>
      <div className="workflow-tabs" role="group" aria-label="Report">
        <button aria-pressed={!finance} onClick={() => setFinance(false)}>
          Peak hours
        </button>
        <button aria-pressed={finance} onClick={() => setFinance(true)}>
          Profit and loss
        </button>
      </div>
      <Demand visible={!finance} />
      {finance && <ProfitReport />}
    </>
  )
}
