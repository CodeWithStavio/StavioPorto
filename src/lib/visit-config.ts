import 'server-only'
import { contactMailbox } from './contact-mail'
import { telegramBot } from './telegram'

export function visitDelivery() {
  const enabled = process.env.VISIT_ALERTS ?? String(process.env.VERCEL_ENV === 'production')
  if (enabled !== 'true') return null
  const smtp = contactMailbox()
  const mailbox = smtp?.auth.user.toLowerCase() === 'clients@stavio.dev' ? smtp : null
  const bot = telegramBot()
  return mailbox || bot ? { mailbox, bot } : null
}
