'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { FiMail, FiUser, FiEdit3, FiCopy } from 'react-icons/fi'
import SentMark from './SentMark'
import SocialLinks from './SocialLinks'
import { trackContactSubmit } from './Analytics'
import { contactDelivered, sharingLocation } from '@/lib/visit-client'
import { profile } from '@/constants'
import { Arrow, WhatsAppLink } from './Shared'

const hints = {
  name: 'Enter your name.',
  email: 'Enter a valid email address.',
  message: 'Enter a message.',
}
type FieldName = keyof typeof hints
type Field = HTMLInputElement | HTMLTextAreaElement

type ContactProps = { canSend: boolean; telegram: boolean; preview: boolean }

export default function Contact({ canSend, telegram, preview }: ContactProps) {
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState('')
  const [pending, setSending] = useState(false)
  const [sentAt, setSentAt] = useState<number | null>(null)
  const sent = sentAt !== null
  const sending = preview ? !sent : pending
  const nameField = useRef<HTMLInputElement>(null)
  const receipt = useRef<HTMLHeadingElement>(null)
  const period = useRef<HTMLElement>(null)
  const departure = useRef<{ x: number; y: number; fades: Animation[] }>()
  const [failed, setFailed] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({})
  const [length, setLength] = useState(0)

  function fieldProps(name: FieldName) {
    const error = errors[name]
    function validate(field: Field) {
      const next = field.validity.valid ? undefined : hints[name]
      if (next !== error) setErrors((previous) => ({ ...previous, [name]: next }))
    }
    return {
      name,
      readOnly: sending,
      required: true,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error ? name + '-error' : undefined,
      onInvalid: (event: FormEvent<Field>) => validate(event.currentTarget),
      onInput: (event: FormEvent<Field>) => {
        const field = event.currentTarget
        if (name === 'message') {
          field.setCustomValidity(field.value.trim() ? '' : hints.message)
          setLength(field.value.length)
        }
        if (error) validate(field)
      },
    }
  }
  function errorHint(name: FieldName) {
    return errors[name] && (
      <span className="field-error" id={name + '-error'}>
        {errors[name]}
      </span>
    )
  }

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2400)
    return () => window.clearTimeout(timer)
  }, [copied])

  useLayoutEffect(() => {
    if (!sent) return
    const origin = departure.current
    departure.current = undefined
    origin?.fades.forEach((fade) => fade.cancel())
    // On a phone the submit button is often a full scroll below the new heading.
    receipt.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
    const dot = period.current
    if (!origin || !dot || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Both positions are viewport coordinates, on opposite sides of the scroll reset.
    const end = dot.getBoundingClientRect()
    const dx = origin.x - end.left - end.width / 2
    const dy = origin.y - end.top - end.height / 2
    const flight = dot.animate(
      [
        { transform: `translate(${dx}px, ${dy}px)` },
        { transform: `translate(${dx / 2}px, ${dy / 2 - 24}px)`, offset: 0.5 },
        { transform: 'none' },
      ],
      { duration: 440, easing: getComputedStyle(dot).getPropertyValue('--ease').trim() },
    )
    return () => flight.cancel()
  }, [sent])

  async function leaveComposer(form: HTMLFormElement) {
    const grid = form.parentElement
    const dot = period.current
    const arrow = form.querySelector('.send .primary .arrow')?.getBoundingClientRect()
    if (!grid?.animate || !dot || !arrow || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const x = arrow.left + arrow.width / 2
    const y = arrow.top + arrow.height / 2
    const timing = { duration: 120, easing: 'ease', fill: 'forwards' } as const
    // Let the period catch the light at the arrow while the old content leaves.
    const fades = Array.from(
      grid.querySelectorAll('.contact-fields, .correspondence, .contact-links'),
      (node) => node.animate({ opacity: [1, 0], transform: ['none', 'translateY(-12px)'] }, timing),
    )
    dot.style.setProperty('--launch-x', x + 'px')
    dot.style.setProperty('--launch-y', y + 'px')
    const spark = dot.animate({ opacity: [0, 1], visibility: ['visible', 'visible'] }, timing)
    departure.current = { x, y, fades: [...fades, spark] }
    await spark.finished
  }

  // Development preview uses the same transition without submitting the form
  // or recording a successful delivery.
  useEffect(() => {
    const form = nameField.current?.form
    if (!preview || sent || !form) return
    form.querySelector('.send .primary')?.scrollIntoView({ block: 'nearest' })
    let active = true
    const timer = window.setTimeout(async () => {
      await leaveComposer(form).catch(() => {})
      if (active) setSentAt(performance.now())
    }, 850)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [preview, sent])

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
    } catch {
      window.prompt('Copy my email address', profile.email)
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (preview || sending || sent) return
    const form = e.currentTarget
    if (!form.checkValidity()) {
      form.querySelector<Field>(':invalid')?.focus()
      return
    }
    const data = new FormData(form)
    const name = String(data.get('name')).trim()
    const email = String(data.get('email')).trim()
    const message = String(data.get('message')).trim()
    const action = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value')
    const subject = 'Portfolio enquiry from ' + name
    const body = [message, '', name, email].join('\n')
    if (action === 'copy') {
      try {
        await navigator.clipboard.writeText([profile.email, subject, body].join('\n\n'))
        setStatus('Draft copied')
      } catch {
        setStatus('Couldn’t copy. Select the message and copy it manually.')
      }
      return
    }
    if (!canSend || action === 'draft') {
      const query = new URLSearchParams({ subject, body })
      window.location.href =
        'mailto:' + profile.email + '?' + query.toString().replace(/\+/g, '%20')
      return
    }

    setSending(true)
    setFailed(false)
    setStatus('')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, email, message, website: data.get('website'),
          locationConsent: (telegram && sharingLocation()) || undefined,
        }),
        signal: AbortSignal.timeout(32000),
      })
      if (response.ok && (await response.json()).sent === true) {
        // An interrupted animation must never turn a confirmed delivery into an error.
        await leaveComposer(form).catch(() => {})
        form.reset()
        setLength(0)
        setErrors({})
        setSentAt(performance.now())
        trackContactSubmit()
        contactDelivered()
      } else {
        setFailed(true)
        if (response.status === 429) {
          setStatus('Too many attempts. Try again in 10 minutes or use your email app.')
        } else if (response.status === 400) {
          setStatus('Check your name, email address and message, then try again.')
        } else {
          setStatus('Couldn’t send your message. Try again or use your email app.')
        }
      }
    } catch {
      setFailed(true)
      setStatus('Couldn’t confirm delivery. Your message is still here.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="wrap contact-grid" data-sent={sent || undefined}>
      <div className="correspondence">
        <h1>
          Get in touch<span aria-hidden="true">.</span>
        </h1>
        <p>{profile.opportunities}</p>
        <div className="direct-email">
          <a href={'mailto:' + profile.email}>
            {profile.email} <Arrow />
          </a>
          <button onClick={copy} aria-label="Copy email" title="Copy email">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d={copied ? 'M4 13l5 5L20 6' : 'M8 8h13v13H8zM15 5V3H3v12h2'} />
            </svg>
          </button>
          <span role="status">{copied && 'Copied'}</span>
        </div>
        <WhatsAppLink />
      </div>
      <form
        className="ph-no-capture"
        method="post"
        noValidate
        aria-label="Contact form"
        aria-busy={sending}
        onInput={() => setStatus('')}
        onSubmit={submit}
      >
        <div className="contact-fields" aria-hidden={sent || undefined}>
          <h2>Write a message</h2>
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            className="contact-trap"
            aria-hidden="true"
          />
          <div className="sender">
            <div className="contact-field">
              <label htmlFor="contact-name">Your name</label>
              <span className="field-surface">
                <FiUser aria-hidden="true" />
                <input
                  {...fieldProps('name')}
                  id="contact-name"
                  ref={nameField}
                  autoComplete="name"
                  placeholder="Full name"
                  maxLength={100}
                  pattern=".*\S.*"
                />
              </span>
              {errorHint('name')}
            </div>
            <div className="contact-field">
              <label htmlFor="contact-email">Email address</label>
              <span className="field-surface">
                <FiMail aria-hidden="true" />
                <input
                  {...fieldProps('email')}
                  id="contact-email"
                  maxLength={254}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  pattern=".+@.+\..+"
                />
              </span>
              {errorHint('email')}
            </div>
          </div>
          <div className="contact-field">
            <div className="message-label">
              <label htmlFor="contact-message">Message</label>
              <span aria-hidden="true">{length} / 1200</span>
            </div>
            <span className="field-surface">
              <FiEdit3 aria-hidden="true" />
              <textarea
                {...fieldProps('message')}
                id="contact-message"
                rows={3}
                maxLength={1200}
                placeholder="What would you like to discuss?"
              />
            </span>
            {errorHint('message')}
          </div>
          <div className="send">
            <button type="submit" className="primary" disabled={sending}>
              {preview ? 'Previewing…' : sending ? 'Sending…' : canSend ? 'Send message' : 'Open email draft'}
              <Arrow dir={canSend || preview ? 'right' : 'up'} />
            </button>
            {failed && (
              <button type="submit" className="copy-draft" value="draft">
                Open email draft
              </button>
            )}
            <button type="submit" className="copy-draft" value="copy" disabled={sending}>
              <FiCopy aria-hidden="true" /> Copy draft
            </button>
            <p role="status">{status}</p>
          </div>
          {preview && <p className="delivery-note">Local preview. No message will be sent.</p>}
          {!preview && canSend && telegram && (
            <p className="delivery-note">
              I get your message and contact details by email and Telegram.
              {' '}With your consent, Telegram includes your approximate location.
            </p>
          )}
        </div>
        {(sending || sent) && (
          <div className="sent-receipt" aria-hidden={!sent || undefined}>
            <SentMark sentAt={sentAt} />
            <div className="intro-content">
              <h1 ref={receipt} tabIndex={-1}>
                <span>Message</span> <span>sent</span><i ref={period} aria-hidden="true" />
              </h1>
              <p>Thank you for getting in touch.</p>
              <div className="intro-actions">
                <Link className="intro-work" href="/work">
                  View work <Arrow dir="right" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSentAt(null)
                    if (!preview) requestAnimationFrame(() => nameField.current?.focus())
                  }}
                >
                  {preview ? 'Replay animation' : 'Write another message'}
                </button>
              </div>
            </div>
          </div>
        )}
      </form>
      <SocialLinks />
    </div>
  )
}
