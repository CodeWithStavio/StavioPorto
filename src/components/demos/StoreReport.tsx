import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import type { landscape } from '@/lib/landscape'

const stores = [
  'Noura Studio',
  'Palm Goods',
  'Clay House',
  'Fennel',
  'Atlas Supply',
  'Mira Home',
  'Dune',
]
const days = [18, 19, 20, 21, 22, 23, 24]
// Sample store/day breakdown. Weekly totals match the portfolio's management report.
const data = [
  [
    [90, 1, 0],
    [100, 1, 1],
    [86, 1, 2],
    [109, 2, 1],
    [91, 1, 0],
    [144, 2, 4],
    [131, 1, 3],
  ],
  [
    [78, 0, 2],
    [94, 2, 2],
    [63, 2, 0],
    [97, 1, 3],
    [88, 0, 2],
    [124, 2, 2],
    [111, 2, 1],
  ],
  [
    [64, 0, 0],
    [75, 0, 2],
    [60, 1, 1],
    [101, 24, 1],
    [68, 6, 0],
    [120, 2, 3],
    [99, 1, 2],
  ],
  [
    [73, 0, 0],
    [85, 1, 1],
    [72, 1, 2],
    [108, 1, 1],
    [93, 2, 1],
    [126, 3, 1],
    [118, 1, 3],
  ],
  [
    [80, 2, 1],
    [82, 2, 1],
    [66, 1, 2],
    [100, 0, 1],
    [94, 1, 1],
    [165, 3, 3],
    [128, 2, 0],
  ],
  [
    [63, 0, 1],
    [78, 1, 1],
    [59, 0, 0],
    [86, 1, 1],
    [65, 2, 1],
    [112, 4, 2],
    [94, 0, 18],
  ],
  [
    [70, 1, 0],
    [86, 2, 2],
    [63, 1, 1],
    [91, 2, 2],
    [78, 3, 1],
    [107, 1, 2],
    [99, 1, 2],
  ],
].flat()
const metrics = ['Orders', 'Failed', 'Pending']
const totals = metrics.map((_, k) => data.reduce((sum, row) => sum + row[k], 0))
const peak = (metric: number) =>
  data.reduce((best, row, i) => (row[metric] > data[best][metric] ? i : best), 0)
const format = (value: number) => value.toLocaleString('en-US')
function download(ar: boolean) {
  const header = ar
    ? 'المتجر,التاريخ,الطلبات,ناجحة,فشلت,معلّقة'
    : 'Store,Date,Orders,Succeeded,Failed,Pending'
  const rows = data.map(([orders, failed, pending], i) =>
    [
      stores[Math.floor(i / 7)],
      '2026-12-' + days[i % 7],
      orders,
      orders - failed - pending,
      failed,
      pending,
    ].join(','),
  )
  const csv = new Blob(['\uFEFF' + [header, ...rows].join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(csv)
  link.download = 'two-connect-sample-' + (ar ? 'ar' : 'en') + '.csv'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
export default function StoreReport() {
  const [ar, toggle] = useState(false)
  const [metric, setMetric] = useState(1)
  const [active, select] = useState(() => peak(1))
  const [ready, setReady] = useState(false)
  const reduce = useReducedMotion()
  const host = useRef<HTMLDivElement>(null)
  const chart = useRef<ReturnType<typeof landscape>>()
  const row = Math.floor(active / 7),
    day = active % 7
  const labels = ar ? ['الطلبات', 'فشلت', 'معلّقة'] : metrics
  const [orders, failed, pending] = data[active]
  const selected = data[active][metric]
  const store = stores[row]
  const date = days[day] + (ar ? ' ديسمبر' : ' Dec')
  useEffect(() => {
    let gone = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        import('@/lib/landscape')
          .then(({ landscape }) => {
            if (gone) return
            chart.current = landscape(host.current!, !!reduce, () => setReady(false), select)
            setReady(true)
          })
          .catch(() => {
            if (!gone) setReady(false)
          })
      },
      { rootMargin: '200px' },
    )
    io.observe(host.current!)
    return () => {
      gone = true
      io.disconnect()
      chart.current?.dispose()
      chart.current = undefined
    }
  }, [reduce])
  useEffect(() => {
    chart.current?.update(
      data.map((cell) => cell[metric]),
      active,
      metric,
    )
  }, [metric, active, ready, reduce])
  const weekly = days.reduce((sum, _, i) => sum + data[row * 7 + i][metric], 0)
  const singular = ['order', 'failure', 'pending order'][metric]
  const plural = ['orders', 'failures', 'pending orders'][metric]
  const share = ((selected / totals[metric]) * 100).toFixed(1) + '%'
  return (
    <div
      className="workbench report"
      dir={ar ? 'rtl' : 'ltr'}
      lang={ar ? 'ar' : 'en'}
      data-metric={metric}
    >
      <div className="stage data-stage">
        <div className="report-head">
          <span>{ar ? 'تقرير تجريبي · 18–24 ديسمبر' : 'Sample · 18–24 Dec'}</span>
          <button lang={ar ? 'en' : 'ar'} onClick={() => toggle(!ar)}>
            {ar ? 'English' : 'العربية'}
          </button>
        </div>
        <div className="metric-switch">
          {labels.map((label, i) => (
            <button
              key={i}
              aria-pressed={metric === i}
              onClick={() => {
                setMetric(i)
                select(peak(i))
              }}
            >
              {label}
              <strong>{format(totals[i])}</strong>
            </button>
          ))}
        </div>
        <div className="city" ref={host} aria-hidden="true">
          <span className="tower-label" hidden={!ready}>
            {selected}
          </span>
          {!ready && (
            <div className="report-grid">
              {data.map((cell, i) => (
                <i
                  key={i}
                  style={{
                    opacity:
                      i === active ? 1 : 0.14 + (0.62 * cell[metric]) / data[peak(metric)][metric],
                  }}
                />
              ))}
            </div>
          )}
        </div>
        <div className="selection">
          <bdi>{store}</bdi>
          <span>{date}</span>
          <b>
            {selected} · {labels[metric]}
          </b>
        </div>
      </div>
      <div className="console">
        <h3>{ar ? 'أداء المتاجر' : 'Store performance'}</h3>
        <p>
          {ready
            ? ar
              ? 'اسحب لتدوير الرسم، واضغط على عمود لعرض بيانات متجر في يوم محدّد.'
              : 'Drag to rotate. Tap a tower to inspect one store on one day.'
            : ar
              ? 'حدّد المتجر واليوم لعرض التفاصيل.'
              : 'Choose a store and day to inspect the numbers.'}
        </p>
        <p className="report-axes">
          {ar ? 'الصفوف هي المتاجر · الأعمدة هي الأيام' : 'Rows are stores · Columns are days'}
        </p>
        <div className="report-filter">
          <div className="store-picker">
            <select
              value={row}
              aria-label={ar ? 'المتجر' : 'Store'}
              onChange={(event) => select(+event.target.value * 7 + day)}
            >
              {stores.map((name, i) => (
                <option value={i} key={name}>
                  {name}
                </option>
              ))}
            </select>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="m3.5 6 4.5 4.5L12.5 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <button onClick={() => select(peak(metric))}>
            {ar ? 'أعلى قيمة ↖' : 'Jump to peak ↗'}
          </button>
        </div>
        <div className="day-strip" role="group" aria-label={ar ? 'ديسمبر' : 'December'}>
          {days.map((dayNumber, i) => {
            const count = data[row * 7 + i][metric]
            const max = Math.max(...days.map((_, d) => data[row * 7 + d][metric]), 1)
            return (
              <button
                key={i}
                aria-label={
                  dayNumber + (ar ? ' ديسمبر' : ' Dec') + ' · ' + count + ' ' + labels[metric]
                }
                aria-pressed={day === i}
                onClick={() => select(row * 7 + i)}
              >
                <b>{count}</b>
                <i style={{ transform: 'scaleY(' + Math.max(0.03, count / max) + ')' }} />
                <span>{dayNumber}</span>
              </button>
            )
          })}
        </div>
        <div className="report-note" aria-live="polite">
          <bdi>{store}</bdi> · {date}
          <p>
            {ar ? (
              <>
                من أصل {orders} طلبًا، نجح {orders - failed - pending} وفشل {failed} وبقي {pending}{' '}
                معلّقًا. حصة هذا المتجر في هذا اليوم من إجمالي{' '}
                {['الطلبات', 'الطلبات الفاشلة', 'الطلبات المعلّقة'][metric]} خلال الأسبوع هي{' '}
                <bdi>{share}</bdi>.
              </>
            ) : (
              <>
                {orders - failed - pending} of {orders} orders synced, {failed} failed and {pending}{' '}
                {pending === 1 ? 'is' : 'are'} pending. This day accounts for <strong>{share}</strong>{' '}
                of the week’s {plural} across all stores.
              </>
            )}
          </p>
        </div>
        <div className="report-download">
          <span>
            {ar
              ? `${format(weekly)} ${['طلب', 'طلب فاشل', 'طلب معلّق'][metric]} هذا الأسبوع`
              : `${format(weekly)} ${weekly === 1 ? singular : plural} this week`}
          </span>
          <button onClick={() => download(ar)}>{ar ? 'تصدير CSV' : 'Export CSV'} ↓</button>
        </div>
      </div>
    </div>
  )
}
