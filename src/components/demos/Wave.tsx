import { useState } from 'react'

const days = ['Friday', 'Sunday']
const clips = [
  { label: 'Interview', verdict: 'Human', sample: 'Museum director · interview' },
  { label: 'Voice-over', verdict: 'Synthetic', sample: 'Machine narration · news brief' },
]

function Signal({ track }: { track: number }) {
  return (
    <svg key={track} viewBox="0 0 480 96" className="voice-signal" aria-hidden="true">
      {Array.from({ length: 96 }, (_, i) => {
        const strength = track ? Math.cos(i * 0.151) ** 4 : Math.sin(i * 0.183) ** 2
        const h = 2 + strength * (18 + 24 * Math.cos(i * (track ? 4 : 7)) ** 2)
        return (
          <path
            key={i}
            d={`M${i * 5 + 2} ${48 - h}v${h * 2}`}
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )
      })}
    </svg>
  )
}

export default function Wave() {
  const [track, setTrack] = useState(0)
  const [day, setDay] = useState(0)
  const [arabic, setArabic] = useState(false)
  const clip = clips[track]
  const supported = day === 1
  const claim = supported ? 'Supported' : 'Misleading'
  const date = arabic ? ['الجمعة', 'الأحد'][day] : days[day]
  return (
    <>
      <div className="wave-tape">
        <div className="sim-line">
          <h3>News clip</h3>
          <div className="transcript-switch">
            <span>Transcript</span>
            <div className="sim-tabs" role="group" aria-label="Transcript">
              <button aria-pressed={!arabic} onClick={() => setArabic(false)}>
                EN
              </button>
              <button lang="ar" aria-pressed={arabic} onClick={() => setArabic(true)}>
                عربي
              </button>
            </div>
          </div>
        </div>
        <Signal track={track} />
        <div className="sim-tabs" role="group" aria-label="Recording">
          {clips.map((item, i) => (
            <button key={i} aria-pressed={i === track} onClick={() => setTrack(i)}>
              {item.label}
            </button>
          ))}
        </div>
        <small>Whisper transcript</small>
        <blockquote dir={arabic ? 'rtl' : 'ltr'} lang={arabic ? 'ar' : 'en'}>
          {arabic ? '«يفتتح متحف المدينة أبوابه يوم ' : '“The city museum opens on '}
          <mark>{date}</mark>
          {arabic ? ' المقبل.»' : '.”'}
        </blockquote>
        <div className="sim-tabs" role="group" aria-label="Change the reported opening day">
          {days.map((name, i) => (
            <button key={name} aria-pressed={day === i} onClick={() => setDay(i)}>
              {name}
            </button>
          ))}
        </div>
        <div className="wave-verdict">
          <span>Voice <b>{clip.verdict}</b></span>
          <span>Claim <b>{claim}</b></span>
        </div>
      </div>
      <div className="wave-results" aria-live="polite">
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
        <div className="source-note">
          <small>Reference · museum bulletin</small>
          <p lang={arabic ? 'ar' : 'en'} dir={arabic ? 'rtl' : 'ltr'}>
            {arabic
              ? '«تأجّل الافتتاح من يوم الجمعة إلى يوم الأحد لاستكمال تجهيز المعرض.»'
              : '“We’ve moved the opening from Friday to Sunday to finish installing the exhibition.”'}
          </p>
        </div>
      </div>
    </>
  )
}
