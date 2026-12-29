import { useEffect, useRef, useState } from 'react'

const requests = [
  {
    name: 'Groceries',
    method: 'NFC',
    amount: 42,
    review: false,
    needs: true,
    reason: 'A familiar store and an ordinary amount.',
  },
  {
    name: 'Headphones',
    method: 'QR',
    amount: 185,
    review: true,
    needs: false,
    reason: 'A first purchase from this seller for an unusually large amount.',
  },
  {
    name: 'Rent share',
    method: 'Transfer',
    amount: 240,
    review: false,
    needs: true,
    reason: 'A regular amount sent to a new recipient.',
  },
]
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const cash = (amount: number) => currency.format(amount)
type Payment = (typeof requests)[number] & { approved: boolean }
export default function Fuse() {
  const [choice, setChoice] = useState(1)
  const [history, setHistory] = useState<Payment[]>([])
  const [step, setStep] = useState<'choose' | 'review' | 'receipt'>('choose')
  const pane = useRef<HTMLDivElement>(null)
  const previous = useRef(step)
  useEffect(() => {
    if (previous.current === step) return
    previous.current = step
    pane.current?.querySelector('h3')?.focus({ preventScroll: true })
    pane.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [step])
  const item = requests[choice]
  const spent = history.filter((p) => p.approved)
  const total = (items: Payment[]) => items.reduce((sum, p) => sum + p.amount, 0)
  const balance = 1000 - total(spent)
  const review = item.review
  const enough = balance >= item.amount
  function complete(approved: boolean) {
    setHistory([{ ...item, approved }, ...history])
    setStep('receipt')
  }
  return (
    <>
      <div className="fuse-wallet">
        <div className="debit">
          <div className="sim-line">
            <b>FUSE</b>
            <span>Wallet · 2048</span>
          </div>
          <small>Available balance</small>
          <strong aria-live="polite">{cash(balance)}</strong>
        </div>
        <small>Monthly plan · 50 / 30 / 20</small>
        {['Needs', 'Wants', 'Savings'].map((name, i) => {
          const budget = [500, 300, 200][i]
          const amount =
            i === 2 ? Math.min(200, balance) : total(spent.filter((p) => p.needs === (i === 0)))
          return (
            <div key={name} className="wallet-budget">
              <div className="sim-line">
                <span>{name}</span>
                <b>
                  ${amount} / ${budget}
                </b>
              </div>
              <div className="sim-meter">
                <i
                  data-over={amount > budget}
                  style={{ width: Math.min((amount / budget) * 100, 100) + '%' }}
                />
              </div>
            </div>
          )
        })}
        <div className="wallet-history" aria-live="polite">
          {history.length > 0 && <small>Latest payments</small>}
          {history.slice(0, 3).map((p, i) => (
            <div key={i} className="sim-line">
              <span>{p.name}</span>
              <span>{p.approved ? '−' + cash(p.amount) : 'Declined'}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="payment-desk" ref={pane}>
        <div className="compact-balance">Available balance · {cash(balance)}</div>
        <div key={step} className="payment-view">
          {step === 'choose' ? (
            <>
              <h3 tabIndex={-1}>Choose a payment</h3>
              <div className="payment-picks">
                {requests.map((p, i) => (
                  <button
                    key={p.name}
                    className="sim-line"
                    aria-pressed={choice === i}
                    onClick={() => setChoice(i)}
                  >
                    <span>
                      {p.name} <small>{p.method}</small>
                    </span>
                    <b>{cash(p.amount)}</b>
                  </button>
                ))}
              </div>
              <p aria-live="polite">
                {!enough ? 'Insufficient funds' : review ? 'Review required' : 'Instant payment'}
              </p>
              <button
                className="sim-action"
                disabled={!enough}
                onClick={() => {
                  if (!review) return complete(true)
                  setStep('review')
                }}
              >
                {review ? 'Review' : 'Pay'} {cash(item.amount)}
              </button>
            </>
          ) : step === 'review' ? (
            <>
              <small>Payment on hold · {item.method}</small>
              <h3 tabIndex={-1}>
                {item.name} · {cash(item.amount)}
              </h3>
              <p>{item.reason}</p>
              <p>Approving this payment leaves {cash(balance - item.amount)} in the wallet.</p>
              <div className="sim-tabs">
                <button onClick={() => complete(false)}>Decline</button>
                <button className="sim-action" onClick={() => complete(true)}>
                  Approve
                </button>
              </div>
            </>
          ) : (
            <>
              <small>Decision / {String(history.length).padStart(3, '0')}</small>
              <h3 tabIndex={-1} role="status">
                {history[0].approved ? 'Payment complete' : 'Payment declined'}
              </h3>
              <p>
                {item.name} · {cash(item.amount)} via {item.method}
              </p>
              <p>
                {history[0].approved
                  ? cash(item.amount) + ' added to ' + (item.needs ? 'needs.' : 'wants.')
                  : 'The balance and spending plan are unchanged.'}
              </p>
              <button className="sim-action" onClick={() => setStep('choose')}>
                Another payment
              </button>
            </>
          )}
        </div>
      </div>
    </>
  )
}
