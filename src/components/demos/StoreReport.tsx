import { useRef, useState } from 'react'
import {
  FiAlertCircle,
  FiArrowRight,
  FiCheck,
  FiDownload,
  FiFileText,
  FiRefreshCw,
  FiShoppingBag,
} from 'react-icons/fi'
import './two-console.css'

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
const original = [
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
const incident = stores.indexOf('Clay House') * days.length + days.indexOf(21)
const corrected = original.map(([orders, failed, pending], i) => [
  orders,
  i === incident ? failed - 1 : failed,
  pending,
])
const peak = (data: number[][], metric: number) =>
  data.reduce((best, row, i) => (row[metric] > data[best][metric] ? i : best), 0)
const format = (value: number) => value.toLocaleString('en-US')
function download(data: number[][]) {
  const header = 'Store,Date,Orders,Succeeded,Failed,Pending'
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
  link.download = 'two-connect-sample-en.csv'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
function TwoMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className="two-mark">
      <rect width="64" height="64" rx="16" fill="#1111d5" />
      <circle cx="32" cy="32" r="24" fill="white" />
      <path
        fill="#1111d5"
        d="M24.5 23C40 3 60 26 21.7 42.4C42 28 33 19 24.5 23M21.7 42.4Q34 45.5 42.3 40C42 47 32 50 21.7 42.4"
      />
    </svg>
  )
}

const catalogue = [
  { id: 'NS-204', name: 'Clay floor lamp', height: 142, finish: 'Sand' },
  { id: 'NS-208', name: 'Clay table lamp', height: 42, finish: 'Sand' },
  { id: 'NS-211', name: 'Clay table lamp', height: 42, finish: 'Onyx' },
]
const source = { sku: 'LAMP-042', height: 42, finish: 'Sand' }
type Mapping =
  | { phase: 'failed' | 'choosing' | 'synced' }
  | { phase: 'linked' | 'mismatch'; item: (typeof catalogue)[number] }
const systems = [
  { label: 'Zid', step: 'Order received', Icon: FiShoppingBag },
  { label: 'Two Connect', step: 'Order accepted', Icon: TwoMark },
  { label: 'NetSuite', step: 'Invoice blocked', Icon: FiFileText },
]

function stepDetails(stage: number, mapping: Mapping) {
  if (stage === 0)
    return '15:13 · Zid sent one paid order from Clay House. The store SKU is LAMP-042.'
  if (stage === 1)
    return '15:13 · Two Connect queued the order and passed its SKU to NetSuite for invoicing.'
  switch (mapping.phase) {
    case 'failed':
      return '15:14 · NetSuite couldn’t find LAMP-042 in its catalogue.'
    case 'choosing':
      return 'No matching item. Retry is blocked. Choose the matching size and finish.'
    case 'mismatch':
      return mapping.item.height !== source.height
        ? 'Wrong size. The order needs a 42 cm lamp. Retry is blocked.'
        : 'Wrong finish. The order needs Sand. Retry is blocked.'
    case 'linked':
      return (
        'LAMP-042 linked to ' + mapping.item.id + '. Retry this invoice using the corrected item.'
      )
    case 'synced':
      return 'Invoice synced. Clay House has 23 failures left on 21 Dec, down from 24.'
  }
}

function Journey({ mapping, update }: { mapping: Mapping; update: (value: Mapping) => void }) {
  const [stage, inspect] = useState(2)
  const actions = useRef<HTMLDivElement>(null)
  const { phase } = mapping
  const synced = phase === 'synced'
  const linked = phase === 'linked'
  const choosing = phase === 'choosing' || phase === 'mismatch'
  const status = synced ? 'Synced' : linked ? 'Ready to retry' : 'Failed'
  function move(next: Mapping) {
    update(next)
    requestAnimationFrame(() => {
      const panel = actions.current
      if (!panel) return
      panel.querySelector('button')?.focus({ preventScroll: true })
      if (panel.getBoundingClientRect().bottom > window.innerHeight - 12)
        panel.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    })
  }
  return (
    <div className="two-journey">
      <div className="two-title">
        <div>
          <span>Clay House · 21 Dec</span>
          <h3>ZID-84932</h3>
        </div>
        <strong className="two-status" data-phase={phase}>
          {status}
        </strong>
      </div>
      <div className="two-path" role="group" aria-label="Inspect processing steps">
        {systems.map(({ label, Icon, step }, i) => {
          const problem = i === 2 && !linked && !synced
          return (
            <button
              key={label}
              aria-pressed={stage === i}
              onClick={() => inspect(i)}
              data-state={problem ? 'failed' : i === 2 && linked ? 'ready' : 'ok'}
            >
              <span>
                <Icon aria-hidden="true" />
                <i>
                  {problem ? <FiAlertCircle /> : i === 2 && linked ? <FiRefreshCw /> : <FiCheck />}
                </i>
              </span>
              <b>{label}</b>
              <small>
                {i === 2 && !problem ? (synced ? 'Invoice synced' : 'Item linked') : step}
              </small>
            </button>
          )
        })}
      </div>
      <div className="two-source">
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <rect width="56" height="56" fill="#f4eee5" rx="8" />
          <ellipse cx="28" cy="47" rx="17" ry="2" fill="#d4c6b5" />
          <path d="M24 22h8v7c0 5 6 5 6 12q0 7-10 7t-10-7c0-7 6-7 6-12z" fill="#a46e4a" />
          <path d="M24 23h4v6c0 6-6 7-6 12q0 4 3 6c-5 0-7-3-7-6 0-7 6-7 6-12z" fill="#c49068" />
          <path fill="#d2b492" d="M17 9h22l5 17H12z" />
          <path fill="#e1c6a8" d="M17 9h13v17H12z" />
          <ellipse cx="28" cy="26" rx="16" ry="1.7" fill={synced ? '#ffedab' : '#b08b67'} />
        </svg>
        <div>
          <b>Clay table lamp</b>
          <span>
            {source.sku} · {source.height} cm · {source.finish}
          </span>
        </div>
      </div>
      <div className="two-resolution" ref={actions}>
        <div role="status">{stepDetails(stage, mapping)}</div>
        {stage !== 2 ? (
          <button className="two-action" onClick={() => inspect(2)}>
            Inspect invoice <FiArrowRight />
          </button>
        ) : choosing ? (
          <div className="two-options" role="group" aria-label="NetSuite catalogue">
            {catalogue.map((item) => (
              <button
                key={item.id}
                aria-label={
                  'Link LAMP-042 to ' + item.name + ' · ' + item.height + ' cm · ' + item.finish
                }
                data-rejected={mapping.phase === 'mismatch' && mapping.item === item}
                onClick={() => {
                  if (item.height === source.height && item.finish === source.finish)
                    move({ phase: 'linked', item })
                  else update({ phase: 'mismatch', item })
                }}
              >
                <span>{item.id}</span>
                <b>
                  {item.height} cm · {item.finish}
                </b>
                <FiArrowRight />
              </button>
            ))}
          </div>
        ) : (
          <button
            className="two-action"
            onClick={() => move({ phase: synced ? 'failed' : linked ? 'synced' : 'choosing' })}
          >
            {synced ? 'Replay investigation' : linked ? 'Retry invoice' : 'Check mapping'}
            {synced || linked ? <FiRefreshCw /> : <FiArrowRight />}
          </button>
        )}
      </div>
    </div>
  )
}

export default function StoreReport() {
  const [metric, setMetric] = useState(1)
  const [active, select] = useState(incident)
  const [mapping, update] = useState<Mapping>({ phase: 'failed' })
  const data = mapping.phase === 'synced' ? corrected : original
  const totals = metrics.map((_, k) => data.reduce((sum, row) => sum + row[k], 0))
  const [orders, failed, pending] = data[active]
  const store = stores[Math.floor(active / 7)]
  const date = days[active % 7] + ' Dec'
  const share = ((data[active][metric] / totals[metric]) * 100).toFixed(1) + '%'
  function navigateCell(event: React.KeyboardEvent<HTMLButtonElement>, i: number) {
    const moves: Record<string, number> = {
      ArrowUp: -7,
      ArrowDown: 7,
      ArrowLeft: -1,
      ArrowRight: 1,
    }
    const delta = moves[event.key]
    if (!delta) return
    event.preventDefault()
    const next = i + delta
    if (
      next < 0 ||
      next >= data.length ||
      (Math.abs(delta) === 1 && Math.floor(next / 7) !== Math.floor(i / 7))
    )
      return
    event.currentTarget.closest('table')?.querySelectorAll('button')[next]?.focus()
    select(next)
  }
  const high = peak(data, metric)
  return (
    <div className="report two-console">
      <div className="two-header">
        <TwoMark />
        <strong>Two Connect</strong>
        <span>Simulation</span>
        <button onClick={() => download(data)}>
          <FiDownload />
          Export CSV
        </button>
      </div>
      <div className="two-grid">
        <Journey
          mapping={mapping}
          update={(value) => {
            update(value)
            select(incident)
            setMetric(1)
          }}
        />
        <div className="two-week">
          <div className="two-week-head">
            <strong>Across 7 stores</strong>
            <span>18–24 Dec</span>
          </div>
          <div className="metric-switch">
            {metrics.map((label, i) => (
              <button key={i} aria-pressed={metric === i} onClick={() => setMetric(i)}>
                {label}
                <strong>{format(totals[i])}</strong>
              </button>
            ))}
          </div>
          <table className="store-matrix" aria-label="By store and day">
            <thead>
              <tr>
                <th scope="col">Store</th>
                {days.map((day) => (
                  <th scope="col" key={day}>
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stores.map((name, row) => (
                <tr key={name}>
                  <th scope="row">
                    <bdi>{name}</bdi>
                  </th>
                  {days.map((day, column) => {
                    const i = row * 7 + column
                    const count = data[i][metric]
                    return (
                      <td key={day}>
                        <button
                          aria-label={
                            name + ' · ' + day + ' Dec' + ' · ' + count + ' ' + metrics[metric]
                          }
                          tabIndex={active === i ? 0 : -1}
                          onKeyDown={(e) => navigateCell(e, i)}
                          aria-pressed={active === i}
                          onClick={() => select(i)}
                          style={{
                            backgroundColor:
                              'rgb(40 43 224 / ' +
                              (0.03 + 0.25 * Math.sqrt(count / data[high][metric])) +
                              ')',
                          }}
                        >
                          {count}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="two-result report-note" aria-live="polite">
            <div className="two-week-head">
              <div className="selection">
                {store} · {date}
              </div>
              {high !== active && (
                <button onClick={() => select(high)}>Peak · {data[high][metric]}</button>
              )}
            </div>
            <div>
              {orders - failed - pending} synced · {failed} failed · {pending} pending
            </div>
            <div>
              {share} of this week’s {['orders', 'failures', 'pending orders'][metric]}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
