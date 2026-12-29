import { useState } from 'react'

const fleet = [
  { number: '07', model: 'Sedan', reserved: [1, 2] },
  { number: '12', model: 'SUV', reserved: [0, 4] },
  { number: '23', model: 'Compact', reserved: [3] },
]
const times = ['08', '10', '12', '14', '16', '18', '20']
const status = ['Available', 'Reserved', 'On hire', 'Returned']

export default function GateCar() {
  const [car, setCar] = useState(0)
  const [start, setStart] = useState(3)
  const [duration, setDuration] = useState(2)
  const [step, setStep] = useState(0)
  const selected = fleet[car]
  const inRange = (i: number) => i >= start && i < start + duration
  const conflict = selected.reserved.find(inRange)
  const late = start + duration >= times.length
  const hasConflict = conflict !== undefined || late
  const interval =
    times[start] +
    ':00 – ' +
    (start + duration === 8 ? '00:00 tomorrow' : String(8 + (start + duration) * 2) + ':00')
  const openSlot = times
    .slice(0, -duration)
    .findIndex((_, slot) =>
      selected.reserved.every((reserved) => reserved < slot || reserved >= slot + duration),
    )
  function pick(i: number, slot: number) {
    setStart(slot)
    setCar(i)
  }
  return (
    <>
      <div className="dispatch-board">
        <div className="sim-line">
          <h3>Terminal 1</h3>
          <span aria-live="polite">{interval}</span>
        </div>
        <div className="slot-labels">
          {times.slice(0, -1).map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        {fleet.map((vehicle, i) => (
          <div key={i} className="fleet-line">
            <span>
              {vehicle.model} · {vehicle.number}
            </span>
            <div className="fleet-slots">
              {times.slice(0, -1).map((t, j) => (
                <button
                  key={j}
                  disabled={step > 0}
                  aria-label={
                    vehicle.model +
                    ' at ' +
                    t +
                    ':00' +
                    (vehicle.reserved.includes(j) ? ', booked' : '')
                  }
                  aria-pressed={i === car && inRange(j)}
                  data-busy={vehicle.reserved.includes(j)}
                  onClick={() => pick(i, j)}
                />
              ))}
            </div>
            {i === car && hasConflict && (
              <div className="fleet-warning">
                <div role="status">
                  <b>{late ? 'Return by 20:00' : 'Booking conflict'}</b>
                  <p>
                    {late
                      ? 'Choose an earlier pickup or a shorter rental.'
                      : 'Already booked from ' + times[conflict!] + ':00.'}
                  </p>
                </div>
                {openSlot >= 0 && (
                  <button onClick={() => pick(car, openSlot)}>
                    Use {times[openSlot]}:00 instead
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
        <div className="sim-line fleet-key">
          <span>Open</span>
          <span>Booked</span>
          <span>Selected</span>
        </div>
      </div>
      <div className="rental">
        <small>
          Vehicle {selected.number} / {selected.model}
        </small>
        <h3>{interval}</h3>
        <div className="sim-tabs" role="group" aria-label="Rental duration">
          {[1, 2, 3].map((d) => (
            <button
              key={d}
              disabled={step > 0}
              aria-pressed={d === duration}
              onClick={() => setDuration(d)}
            >
              {d * 2} hours
            </button>
          ))}
        </div>
        {hasConflict && (
          <p role="status">
            {late
              ? 'This rental ends after the 20:00 closing time.'
              : 'This rental overlaps another reservation.'}
          </p>
        )}
        {!hasConflict && (
          <div aria-live="polite">
            <b>{status[step]}</b>
            <p>
              {
                [
                  'This car is free for the full rental. Reserve it for pickup at the terminal.',
                  'Vehicle held for pickup. Hand over the keys to start the rental.',
                  'Keys collected. The vehicle is out of the fleet until it returns.',
                  'Keys returned. The vehicle is back at Terminal 1.',
                ][step]
              }
            </p>
          </div>
        )}
        <button
          className="sim-action"
          disabled={hasConflict}
          onClick={() => setStep((step + 1) % 4)}
        >
          {['Reserve car', 'Hand over keys', 'Return vehicle', 'New rental'][step]}
        </button>
      </div>
    </>
  )
}
