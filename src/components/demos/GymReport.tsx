import { useId, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

// Sample daily entries in halalas. The weekly totals reconcile to the Olaya
// profit and loss capture in the project gallery, before VAT.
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

export default function GymReport() {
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
