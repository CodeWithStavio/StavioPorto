import type { NextRequest } from 'next/server'
import { profile } from '@/constants'
import { contactMailbox, sendPortfolioMail } from '@/lib/contact-mail'
import { notify, telegramBot } from '@/lib/telegram'
import { alertLocation } from '@/lib/telegram-location'
import { visitDelivery } from '@/lib/visit-config'

export const runtime = 'nodejs'
export const maxDuration = 30

// Best-effort per-instance throttling. Keep memory bounded during traffic spikes.
const attempts = new Map<string, { count: number; until: number }>()
function retryAfter(ip: string) {
  const now = Date.now()
  const entry = attempts.get(ip)
  if (entry && entry.until > now) {
    if (entry.count >= 3) return Math.ceil((entry.until - now) / 1000)
    entry.count++
  } else {
    if (attempts.size >= 2048) {
      attempts.forEach((value, key) => {
        if (value.until <= now) attempts.delete(key)
      })
      if (attempts.size >= 2048) return 60
    }
    attempts.set(ip, { count: 1, until: now + 10 * 60_000 })
  }
  return 0
}

function parseContact(input: unknown) {
  if (!input || typeof input !== 'object') return
  const { name, email, message, website, locationConsent } = input as Record<string, unknown>
  if (
    website ||
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof message !== 'string'
  )
    return
  if (!name.trim() || name.length > 100 || /[\r\n]/.test(name)) return
  if (email.length > 254 || !/^[a-z0-9._%+'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)) return
  if (!message.trim() || message.length > 1200 || message.includes('\0')) return
  return { name: name.trim(), email, message: message.trim(), locationConsent }
}

const limit = 12 * 1024

export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin')
  const host = req.headers.get('host')
  if (origin !== 'https://' + host && origin !== 'http://' + host)
    return new Response(null, { status: 403 })
  if (req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return new Response(null, { status: 415 })
  }
  const reader = req.body?.getReader()
  if (!reader) return new Response(null, { status: 400 })
  const chunks: Uint8Array[] = []
  let size = 0
  let details
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limit) {
        await reader.cancel()
        return new Response(null, { status: 413 })
      }
      chunks.push(value)
    }
    details = parseContact(JSON.parse(Buffer.concat(chunks).toString('utf8')))
  } catch {
    return new Response(null, { status: 400 })
  }
  if (!details) return new Response(null, { status: 400 })
  const mailbox = contactMailbox()
  if (!mailbox) return new Response(null, { status: 503 })

  const ip = process.env.VERCEL ? req.headers.get('x-forwarded-for')?.split(',')[0].trim() : req.ip
  const seconds = retryAfter(ip || 'local')
  if (seconds) {
    return new Response(null, { status: 429, headers: { 'Retry-After': String(seconds) } })
  }

  const { name, email, message } = details
  try {
    const accepted = await sendPortfolioMail(mailbox, {
      to: profile.email,
      replyTo: { name, address: email },
      subject: 'Portfolio enquiry from ' + name,
      text: message + '\n\n' + name + '\n' + email,
    })
    if (!accepted) return new Response(null, { status: 502 })
  } catch {
    // SMTP errors can include addresses or server details.
    return new Response(null, { status: 502 })
  }

  // Telegram is secondary. Never ask the visitor to resend an accepted email.
  const bot = telegramBot()
  if (bot) {
    const location = visitDelivery()?.bot ? alertLocation(req.headers, details.locationConsent) : undefined
    await notify(bot, [
      'New portfolio email → ' + profile.email,
      'From ' + name + ' <' + email + '>',
      new Date().toISOString(),
      '',
      message,
    ].join('\n'), { location })
  }
  return Response.json({ sent: true })
}
