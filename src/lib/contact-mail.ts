import 'server-only'
import { createTransport, type SendMailOptions } from 'nodemailer'

export function contactMailbox() {
  const user = process.env.SMTP_USER?.trim()
  const pass = process.env.SMTP_PASSWORD
  const host = process.env.SMTP_HOST?.trim() || 'mail.stavio.dev'
  const port = Number(process.env.SMTP_PORT || 465)
  if (!user || !pass || ![465, 587].includes(port)) return null
  return { host, port, auth: { user, pass } }
}

export async function sendPortfolioMail(
  mailbox: NonNullable<ReturnType<typeof contactMailbox>>,
  mail: Pick<SendMailOptions, 'to' | 'replyTo' | 'subject' | 'text'>,
) {
  const smtp = createTransport({
    ...mailbox,
    secure: mailbox.port === 465,
    requireTLS: true,
    connectionTimeout: 6000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
    disableFileAccess: true,
    disableUrlAccess: true,
  })
  const result = await smtp.sendMail({
    ...mail,
    from: { name: 'Stavio portfolio', address: mailbox.auth.user },
  })
  return result.accepted.length > 0
}
