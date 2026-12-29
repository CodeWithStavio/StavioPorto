import { useLayoutEffect, useRef, useState } from 'react'

const menu = [
  { name: 'Cappuccino', price: 350 },
  { name: 'Focaccia', price: 950 },
  { name: 'Lemon tart', price: 450 },
]
const states = ['Open', 'In kitchen', 'Served', 'Paid']
const tables = [
  { id: '07', stage: 1, items: [1, 1, 0] },
  { id: '08', stage: 0, items: [2, 1, 1] },
  { id: '09', stage: 0, items: [0, 0, 0] },
  { id: '10', stage: 2, items: [0, 2, 2] },
]
const euro = (amount: number) => '€' + (amount / 100).toFixed(2)

export default function AceLounge() {
  const [floor, setFloor] = useState(tables)
  const [active, setActive] = useState(1)
  const desk = useRef<HTMLDivElement>(null)
  const followTicket = useRef(false)
  const { id, stage, items } = floor[active]
  const total = items.reduce((sum, n, i) => sum + n * menu[i].price, 0)
  useLayoutEffect(() => {
    if (!followTicket.current) return
    followTicket.current = false
    desk.current?.scrollIntoView({ behavior: 'instant', block: 'start' })
  }, [stage])
  function change(next: number, quantities = items) {
    setFloor(floor.map((t, i) => (i === active ? { ...t, stage: next, items: quantities } : t)))
  }
  function count(index: number, delta: number) {
    change(
      0,
      items.map((n, i) => (i === index ? n + delta : n)),
    )
  }
  return (
    <>
      <div className="floor-plan">
        <div className="sim-line">
          <h3>Dining room</h3>
          <span>{floor.filter((t) => t.stage === 1).length} in kitchen</span>
        </div>
        <div className="floor-tables" role="group" aria-label="Select a table">
          {floor.map(({ id, stage, items }, i) => (
            <button key={id} aria-pressed={i === active} onClick={() => setActive(i)}>
              <b>{id}</b>
              <span>{items.some(Boolean) ? states[stage] : 'Vacant'}</span>
            </button>
          ))}
        </div>
        <div className="kitchen-rail">
          <small>Kitchen queue</small>
          {floor.every((t) => t.stage !== 1) && <div>No orders waiting</div>}
          {floor.map(
            (table, i) =>
              table.stage === 1 && (
                <button key={table.id} onClick={() => setActive(i)}>
                  <b>#{table.id}</b>{' '}
                  {table.items
                    .map((n, j) => (n ? n + ' × ' + menu[j].name : ''))
                    .filter(Boolean)
                    .join(' · ')}
                </button>
              ),
          )}
        </div>
      </div>
      <div className="order-desk" ref={desk}>
        <div className="order-slip" key={id}>
          <div className="sim-line">
            <h3>Table {id}</h3>
            <strong aria-live="polite">{items.some(Boolean) ? states[stage] : 'Vacant'}</strong>
          </div>
          <div className="service-progress" aria-hidden="true">
            {states.map((s, i) => (
              <i key={s} data-done={i <= stage} />
            ))}
          </div>
          {menu.map(
            ({ name, price }, i) =>
              (stage === 0 || items[i] > 0) && (
                <div className="order-line" key={name}>
                  <span>
                    {name}
                    <small>{euro(price)} each</small>
                  </span>
                  {stage === 0 ? (
                    <div className="order-count">
                      <button
                        aria-label={'Remove ' + name}
                        onClick={() => count(i, -1)}
                        disabled={!items[i]}
                      >
                        −
                      </button>
                      {items[i]}
                      <button
                        aria-label={'Add ' + name}
                        onClick={() => count(i, 1)}
                        disabled={items[i] >= 20}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <span>× {items[i]}</span>
                  )}
                  <b>{euro(price * items[i])}</b>
                </div>
              ),
          )}
          <div className="sim-line order-sum" aria-live="polite">
            <b>{stage === 3 ? 'Receipt total' : 'Total'}</b>
            <b>{euro(total)}</b>
          </div>
          {stage === 3 && (
            <div className="receipt-status" role="status">
              Paid in full
            </div>
          )}
        </div>
        <button
          className="sim-action"
          disabled={!total}
          onClick={() => {
            followTicket.current = window.matchMedia('(max-width: 760px)').matches
            if (stage === 3) change(0, [0, 0, 0])
            else change(stage + 1)
          }}
        >
          {['Send to kitchen', 'Mark served', 'Take payment', 'New order'][stage]}
        </button>
      </div>
    </>
  )
}
