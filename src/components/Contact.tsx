'use client'

import { useEffect, useState } from 'react'
import { profile, socials } from '@/constants'
import { Arrow, PageIntro } from './Shared'

const topics = [
  ['Project', 'What are you building, and where could I help?'],
  ['Job offer', 'Tell me about the team, role and location.'],
  ['AI internship', 'What problem is your team researching?'],
  ['Other', 'What’s on your mind?'],
]

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const [topic, setTopic] = useState(0)
  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2400)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
    } catch {
      window.prompt('Copy my email address', profile.email)
    }
  }
  return (
    <div className="wrap contact-grid">
      <div>
        <PageIntro label="Contact" title="Let’s talk">
          {profile.opportunities}
        </PageIntro>
        <div className="direct-email">
          <a href={'mailto:' + profile.email}>{profile.email}</a>
          <button className="circle" onClick={copy} aria-label="Copy email" title="Copy email">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d={copied ? 'M4 13l5 5L20 6' : 'M8 8h12v13H8zM15 5V3H4v13h1'} />
            </svg>
          </button>
          <span role="status">{copied && 'Copied'}</span>
        </div>
        <div className="contact-links">
          {socials.slice(0, 2).map(([name, href]) => (
            <a key={name} href={href} target="_blank" rel="noreferrer">
              {name} <Arrow />
            </a>
          ))}
          <a href="/resume.pdf" download="Mustafa-Alhassny.pdf">
            Résumé <Arrow dir="down" />
          </a>
        </div>
      </div>
      <form
        aria-label="Email draft"
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const name = String(data.get('name')).trim()
          const query = new URLSearchParams({
            subject: topics[topic][0] + ' enquiry from ' + name,
            body: String(data.get('message')).trim() + '\n\n' + name + '\n' + data.get('email'),
          })
          window.location.href =
            'mailto:' + profile.email + '?' + query.toString().replace(/\+/g, '%20')
        }}
      >
        <h2>Write a message</h2>
        <div className="topics" role="group" aria-label="Message topic">
          {topics.map(([name], i) => (
            <button type="button" key={name} aria-pressed={i === topic} onClick={() => setTopic(i)}>
              {name}
            </button>
          ))}
        </div>
        <div className="sender">
          <label>
            Your name
            <input
              name="name"
              autoComplete="name"
              placeholder="Full name"
              required
              maxLength={100}
              pattern=".*\S.*"
            />
          </label>
          <label>
            Email address
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              required
            />
          </label>
        </div>
        <label>
          Message
          <textarea
            name="message"
            rows={4}
            maxLength={1200}
            required
            placeholder={topics[topic][1]}
            onChange={(e) =>
              e.target.setCustomValidity(e.target.value.trim() ? '' : 'Please enter a message.')
            }
          />
        </label>
        <div className="send">
          <button type="submit" className="primary">
            Open email draft <Arrow />
          </button>
          <p>Review and send in your email app.</p>
        </div>
      </form>
    </div>
  )
}
