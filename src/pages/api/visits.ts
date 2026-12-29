import type { NextApiRequest, NextApiResponse } from 'next'
import { sendPortfolioMail } from '@/lib/contact-mail'
import { notify } from '@/lib/telegram'
import { alertLocation } from '@/lib/telegram-location'
import { visitDelivery } from '@/lib/visit-config'
import { forgetCookie, visitCookie } from '@/lib/visit-cookie'
import { clientAddress, parsePages, readReceipt, receipt, report } from '@/lib/visit-report'

export const config = { api: { bodyParser: { sizeLimit: '12kb' } }, maxDuration: 30 }

// Independent of the enquiry limit. Bound both per-address and total mail volume
// on each instance. Empty the address map every window so no IP log stays in RAM.
const counts = new Map<string, number>()
let reset = 0
function limited(key: string, maximum: number) {
  if (Date.now() >= reset) {
    counts.clear()
    reset = Date.now() + 10 * 60_000
  }
  const count = counts.get(key) ?? 0
  if (count >= maximum || counts.size >= 4096) return true
  counts.set(key, count + 1)
  return false
}

export default async function visits(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store')
  if (req.method !== 'POST' && req.method !== 'DELETE') return res.status(405).end()
  const { host, origin } = req.headers
  if (!host || (origin !== 'https://' + host && origin !== 'http://' + host))
    return res.status(403).end()
  if (req.method === 'DELETE') {
    forgetCookie(req, res)
    return res.status(204).end()
  }
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json')
    return res.status(415).end()
  if (req.headers.dnt === '1' || req.headers['sec-gpc'] === '1' || req.body?.consent !== true)
    return res.status(403).end()
  const pages = parsePages(req.body.pages)
  if (!pages || pages.length !== 1) return res.status(400).end()
  const { event } = req.body
  if (event !== undefined && (
    event !== 'cv-download' || req.body.receipt !== undefined || req.body.reload !== undefined
  )) return res.status(400).end()
  const delivery = visitDelivery()
  if (!delivery) return res.status(503).end()
  const { mailbox, bot } = delivery
  const location = bot ? alertLocation(req.headers, req.body.locationConsent) : undefined
  const session = visitCookie(req, res, bot?.token ?? mailbox!.auth.pass)
  const ip = clientAddress(req)
  const ua = req.headers['user-agent'] ?? ''
  const entry = pages[0].path
  const action = req.body.reload === true ? 'Page refreshed' : 'Page viewed'

  if (event === 'cv-download') {
    if (!bot) return res.status(204).end()
    if (limited('cv:' + ip, 10) || limited('downloads', 100)) return res.status(429).end()
    // A quick click can arrive before the first visit has issued its cookie.
    // Never replace that cookie, create a second visit email or return an edit receipt.
    const label = 'CV download requested' + (session.returning ? ' · ' + session.id : '')
    const { text } = report(pages, ip, ua, Date.now(), label)
    const sent = await notify(bot, text, { location })
    return res.status(sent ? 204 : 502).end()
  }

  if (req.body.receipt !== undefined) {
    const visit = bot && readReceipt(bot, req.body.receipt, entry)
    if (!bot || !visit) return res.status(403).end()
    if (limited('edit:' + visit.id, 100)) return res.status(429).end()
    const { text } = report(pages, ip, ua, visit.started, visit.label)
    const updated = await notify(bot, text, { location, messageId: visit.id })
    if (session.returning && visit.label.endsWith(session.id)) session.renew()
    return res.status(updated ? 204 : 502).end()
  }

  if (session.returning) {
    if (limited('page:' + session.id, 60) || limited('pages', 300)) return res.status(429).end()
  } else if (limited('open:' + ip, 6) || limited('all', 60)) return res.status(429).end()
  const now = Date.now()
  const label = (session.returning ? action : 'New visit') + ' · ' + session.id
  const { title, text } = report(pages, ip, ua, now, label)
  const [sent, message] = await Promise.all([
    !session.returning && mailbox && sendPortfolioMail(mailbox, {
      to: mailbox.auth.user,
      subject: title,
      text,
    }).catch(() => {
      console.warn('Visit email unavailable')
      return false
    }),
    bot && notify(bot, text, { location }),
  ])
  if (!sent && !message && !(session.returning && !bot)) return res.status(502).end()
  session.renew()
  return res.json({ receipt: bot && message ? receipt(bot, message, now, entry, label) : null })
}
