import 'server-only'
import { contactMailbox } from './contact-mail'
import { telegramBot } from './telegram'

export function measurementId() {
  if (process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'false') return
  // The GA4 measurement ID is public. Keep preview builds and local traffic out of it.
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ||
    (process.env.VERCEL_ENV === 'production' ? 'G-61BR1FZRPZ' : '')
  if (/^G-[A-Z0-9]+$/.test(id) && id !== 'G-XXXXXXXXXX') return id
}

export function visitDelivery() {
  const enabled = process.env.VISIT_ALERTS ?? String(process.env.VERCEL_ENV === 'production')
  if (enabled !== 'true') return null
  const smtp = contactMailbox()
  const mailbox = smtp?.auth.user.toLowerCase() === 'clients@stavio.dev' ? smtp : null
  const bot = telegramBot()
  return mailbox || bot ? { mailbox, bot } : null
}
