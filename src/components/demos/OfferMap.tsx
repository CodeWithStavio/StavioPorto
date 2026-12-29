import { useState } from 'react'

const deals = [
  { name: 'Coffee', shop: 'Daily Grind', meters: 180, angle: 222, rates: [15, 0], bill: 8 },
  { name: 'Lunch', shop: 'The Terrace', meters: 320, angle: -20, rates: [10, 20], bill: 45 },
  { name: 'Fitness', shop: 'West Studio', meters: 560, angle: 112, rates: [10, 0], bill: 65 },
  { name: 'Shopping', shop: 'Dover Lane', meters: 740, angle: 43, rates: [0, 25], bill: 120 },
  { name: 'Dinner', shop: 'Oak & Ember', meters: 780, angle: -145, rates: [20, 10], bill: 80 },
]
// Scale metres to the 600 × 480 street drawing.
const scale = 0.26
const cards = ['Violet', 'Graphite']
const pounds = (value: number) => '£' + value.toFixed(2)

function Streets() {
  return (
    <svg viewBox="0 0 600 480" aria-hidden="true">
      <defs>
        <pattern
          id="district"
          width="114"
          height="96"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-27)"
        >
          <g fill="#28273a" stroke="#3c3b50" strokeWidth="2">
            <rect x="4" y="4" width="62" height="50" rx="4" />
            <rect x="74" y="4" width="36" height="50" rx="4" />
            <rect x="4" y="62" width="106" height="30" rx="4" />
          </g>
          <path d="M37 5v49M75 26h34M14 75h62" stroke="#323146" strokeWidth="4" />
        </pattern>
        <path
          id="main-roads"
          d="M-20 369L620 43M395 -10L607 405M-10 87L190 490M75 -10L257 320L355 525M-40 149L324 -36M613 220L60 502M576 503L400 175L297 -30"
        />
      </defs>
      <rect width="600" height="480" fill="url(#district)" />
      <path d="M0 360L116 300L197 480H0ZM600 277L554 304L600 393Z" fill="#222e41" />
      <use href="#main-roads" stroke="#171725" strokeWidth="19" fill="none" />
      <use href="#main-roads" stroke="#46455e" strokeWidth="10" fill="none" />
      <g fontSize="13" fill="#b9b7cb" letterSpacing="3">
        <text x="350" y="76">
          MAYFAIR
        </text>
        <text x="18" y="403">
          PARK
        </text>
        <text transform="translate(48 318) rotate(-27)" fontSize="11">
          CURZON ST
        </text>
      </g>
    </svg>
  )
}

export default function OfferMap() {
  const [card, selectCard] = useState(0)
  const [radius, setRadius] = useState(800)
  const [selected, select] = useState(deals[1])
  const nearby = deals.filter((d) => d.meters <= radius && d.rates[card])
  const active = selected.meters <= radius ? selected : nearby[0]
  const nearest = deals.find((d) => d.rates[card])!
  const alternate = 1 - card
  const rate = active?.rates[card]
  const other = active?.rates[alternate]
  const difference = active && (active.bill * (other - rate)) / 100
  return (
    <div className="workbench offers">
      <div className="stage map-stage">
        <div className="stage-head">
          <span>Mayfair · Sample map</span>
          <span>
            {nearby.length} {nearby.length === 1 ? 'match' : 'matches'}
          </span>
        </div>
        <div className="streets">
          <Streets />
          <div className="reach" style={{ width: (radius * scale) / 3 + '%' }} />
          <i className="position-dot" aria-hidden="true" />
          {nearby.map((d) => {
            const angle = (d.angle * Math.PI) / 180
            return (
              <button
                key={d.name}
                aria-label={d.shop + ' on map'}
                aria-pressed={active === d}
                style={{
                  left: 50 + (Math.cos(angle) * d.meters * scale) / 6 + '%',
                  top: 50 + (Math.sin(angle) * d.meters * scale) / 4.8 + '%',
                }}
                onClick={() => select(d)}
              >
                <span>{d.rates[card]}%</span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="console">
        <div className="credit-cards" role="group" aria-label="Choose a bank card">
          {cards.map((name, i) => (
            <button key={name} onClick={() => selectCard(i)} aria-pressed={i === card}>
              <strong>{name}</strong>
              <span>•••• {i ? '2208' : '1024'}</span>
            </button>
          ))}
        </div>
        <div className="savings" aria-live="polite">
          {active ? (
            <>
              <div className="offer-price">
                <strong>
                  {active.shop} · {rate ? rate + '% off' : 'No offer'}
                </strong>
                <span>
                  {rate > 0 && <del>{pounds(active.bill)}</del>}{' '}
                  <b>{pounds(active.bill * (1 - rate / 100))}</b>
                </span>
              </div>
              {difference > 0 ? (
                <button onClick={() => selectCard(alternate)}>
                  Save {pounds(difference)} more with {cards[alternate]} →
                </button>
              ) : (
                <p>
                  {cards[card]} saves you {pounds((active.bill * rate) / 100)}.{' '}
                  {other
                    ? cards[alternate] + ' only saves ' + pounds((active.bill * other) / 100) + '.'
                    : cards[alternate] + ' has no offer here.'}
                </p>
              )}
            </>
          ) : (
            <p>No matches within {radius} m</p>
          )}
        </div>
        <label className="distance">
          Search radius <span aria-hidden="true">{radius} m</span>
          <input
            type="range"
            min="100"
            max="800"
            step="50"
            value={radius}
            aria-valuetext={radius + ' metres'}
            onChange={(e) => {
              const next = +e.target.value
              if (selected.meters > next) select(nearest)
              setRadius(next)
            }}
          />
        </label>
        {nearby.length ? (
          <div className="pick-list">
            {nearby.map((d) => (
              <button key={d.name} aria-pressed={d === active} onClick={() => select(d)}>
                <span>{d.shop}</span>
                <small>
                  {d.name} · {d.meters} m
                </small>
                <b>{d.rates[card]}% off</b>
              </button>
            ))}
          </div>
        ) : (
          <>
            <h3>No nearby deals</h3>
            <p>
              The closest offer for {cards[card]} is {nearest.meters} m away.
            </p>
            <button
              className="commit"
              onClick={() => {
                select(nearest)
                setRadius(Math.ceil(nearest.meters / 50) * 50)
              }}
            >
              Include nearest offer
            </button>
          </>
        )}
      </div>
    </div>
  )
}
