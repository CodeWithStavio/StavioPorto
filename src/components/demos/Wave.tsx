import { useState } from 'react'

const days = ['Friday', 'Sunday']
const clips = [
  { label: 'Interview', verdict: 'Human', sample: 'Museum director · interview' },
  { label: 'Voice-over', verdict: 'Synthetic', sample: 'Machine narration · news brief' },
]

export default function Wave() {
  const [track, setTrack] = useState(0)
  const [day, setDay] = useState(0)
  const clip = clips[track]
  const supported = day === 1
  const claim = supported ? 'Supported' : 'Misleading'
  return (
    <>
      <div className="wave-tape">
        <h3>News report</h3>
        <small>Recording source</small>
        <div className="sim-tabs" role="group" aria-label="Recording">
          {clips.map((item, i) => (
            <button key={i} aria-pressed={i === track} onClick={() => setTrack(i)}>
              {item.label}
            </button>
          ))}
        </div>
        <small>Reported opening date</small>
        <blockquote>
          “The city museum opens on <mark>{days[day]}</mark>.”
        </blockquote>
        <div className="sim-tabs" role="group" aria-label="Change the reported opening day">
          {days.map((name, i) => (
            <button key={name} aria-pressed={day === i} onClick={() => setDay(i)}>
              {name}
            </button>
          ))}
        </div>
        <div className="wave-verdict">
          <span>
            Voice <b>{clip.verdict}</b>
          </span>
          <span>
            Claim <b>{claim}</b>
          </span>
        </div>
      </div>
      <div className="wave-results" aria-live="polite">
        <div className="source-note">
          <small>Reference · museum bulletin</small>
          <p>
            “We’ve moved the opening from Friday to Sunday to finish installing the exhibition.”
          </p>
        </div>
        <div key={track} className="analysis-result">
          <small>01 / Wav2Vec2</small>
          <h3>{clip.verdict} voice</h3>
          <p>{clip.sample}</p>
        </div>
        <div key={'claim' + day} className="analysis-result">
          <small>02 / XLM-RoBERTa</small>
          <h3>{claim} claim</h3>
          <p>
            {supported
              ? 'Sunday matches the revised schedule.'
              : 'Friday was the original date. The opening moved to Sunday.'}
          </p>
        </div>
      </div>
    </>
  )
}
