import { useState } from 'react'

const names = ['Maya', 'Omar', 'Lea']
const trip = [
  { name: 'Stay', total: '90', paid: ['90', '0', '0'] },
  { name: 'Dinner', total: '48', paid: ['0', '32', '16'] },
  { name: 'Taxi', total: '18', paid: ['0', '18', '0'] },
]
const dollars = (amount: number) => '$' + (amount / 100).toFixed(2)
function cents(value: string) {
  const [whole, fraction = ''] = value.split('.')
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}
function unallocated(bill: (typeof trip)[number]) {
  return cents(bill.total) - bill.paid.reduce((sum, p) => sum + cents(p), 0)
}
function split(bills: typeof trip) {
  const paid = names.map((_, i) => bills.reduce((sum, bill) => sum + cents(bill.paid[i]), 0))
  const total = bills.reduce((sum, bill) => sum + cents(bill.total), 0)
  // Rotate through the group once for any leftover cents.
  const share = names.map(
    (_, i) => Math.floor(total / names.length) + Number(i < total % names.length),
  )
  const net = paid.map((value, i) => value - share[i])
  const transfers = []
  for (let from = 0; from < net.length; from++) {
    for (let to = 0; to < net.length && net[from] < 0; to++) {
      if (net[to] <= 0) continue
      const amount = Math.min(-net[from], net[to])
      net[to] -= amount
      net[from] += amount
      transfers.push({ from, to, amount })
    }
  }
  return { paid, share, transfers }
}

export default function Divvy() {
  const [bills, setBills] = useState(trip)
  const [balancedBills, setBalancedBills] = useState(trip)
  const [current, setCurrent] = useState(1)
  const [settled, setSettled] = useState<number[]>([])
  const bill = bills[current]
  const gap = unallocated(bill)
  const total = bills.reduce((sum, item) => sum + cents(item.total), 0)
  const { paid, share, transfers } = split(balancedBills)
  const due = transfers.reduce((sum, t, i) => sum + (settled.includes(i) ? 0 : t.amount), 0)
  const valid = !gap && cents(bill.total) > 0
  function edit(raw: string, index?: number) {
    const value = raw.replace(',', '.')
    if (!/^\d{0,5}(\.\d{0,2})?$/.test(value)) return
    const next =
      index === undefined
        ? { ...bill, total: value }
        : { ...bill, paid: bill.paid.map((v, i) => (i === index ? value : v)) }
    const updatedBills = bills.map((item, i) => (i === current ? next : item))
    setBills(updatedBills)
    if (cents(next.total) > 0 && !unallocated(next)) setBalancedBills(updatedBills)
  }
  return (
    <>
      <div className="trip-editor">
        <div className="sim-line">
          <h3>Weekend trip</h3>
          <b>{dollars(total)}</b>
        </div>
        <div className="sim-tabs" role="group" aria-label="Select an expense">
          {bills.map(({ name }, i) => (
            <button
              key={name}
              onClick={() => setCurrent(i)}
              disabled={!valid && current !== i}
              aria-pressed={current === i}
            >
              {name}
            </button>
          ))}
        </div>
        <fieldset disabled={settled.length > 0}>
          <label className="sim-line">
            <b>{bill.name} total</b>
            <span>
              ${' '}
              <input
                aria-label="Bill total"
                inputMode="decimal"
                value={bill.total}
                onChange={(e) => edit(e.target.value)}
              />
            </span>
          </label>
          <small>Paid by</small>
          {names.map((name, i) => (
            <label className="sim-line" key={name}>
              <span>
                <i className="initial">{name[0]}</i>
                {name}
              </span>
              <span>
                ${' '}
                <input
                  aria-label={name + ' paid'}
                  inputMode="decimal"
                  value={bill.paid[i]}
                  onChange={(e) => edit(e.target.value, i)}
                />
              </span>
            </label>
          ))}
        </fieldset>
        <div aria-live="polite" className="split-note" data-invalid={!valid}>
          {!cents(bill.total)
            ? 'Enter a bill total above zero.'
            : gap
              ? dollars(Math.abs(gap)) + (gap > 0 ? ' still to allocate.' : ' over the bill total.')
              : settled.length
                ? 'Undo repayments to edit expenses.'
                : 'Contributions match the bill.'}
        </div>
      </div>
      <div className="split-ledger" aria-live="polite">
        <small>{valid ? 'Trip balance' : 'Trip balance · Settlement paused'}</small>
        <h3>{due ? dollars(due) + ' to settle' : 'All settled'}</h3>
        <div className="shares">
          <div>
            <span>Friend</span>
            <span>Paid</span>
            <span>Share</span>
          </div>
          {names.map((name, i) => (
            <div key={name}>
              <b>{name}</b>
              <span>{dollars(paid[i])}</span>
              <span>{dollars(share[i])}</span>
            </div>
          ))}
        </div>
        {transfers.map(({ from, to, amount }, i) => {
          const done = settled.includes(i)
          const who = names[from] + ' to ' + names[to]
          return (
            <div key={who} className="sim-line debt" data-settled={done}>
              <span>
                {names[from]} → {names[to]}
                <b>{dollars(amount)}</b>
              </span>
              <button
                disabled={!valid}
                aria-label={(done ? 'Undo ' : 'Settle ') + who}
                onClick={() =>
                  setSettled(done ? settled.filter((id) => id !== i) : [...settled, i])
                }
              >
                {done ? 'Undo' : 'Settle'}
              </button>
            </div>
          )
        })}
      </div>
    </>
  )
}
