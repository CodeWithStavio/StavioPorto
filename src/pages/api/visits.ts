import type { NextApiRequest, NextApiResponse } from 'next'
import { notify } from '@/lib/telegram'
import { alertLocation } from '@/lib/telegram-location'
import { postHogProject, visitDelivery } from '@/lib/visit-config'
import { forgetCookie, nextVisitNumber, readJourney, saveJourney } from '@/lib/visit-cookie'
import { mergeVisit, parseUpdate, rateKey, report } from '@/lib/visit-report'

export const config = { api: { bodyParser: { sizeLimit: '4kb' } }, maxDuration: 10 }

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
  const update = parseUpdate(req.body)
  if (!update) return res.status(400).end()
  const bot = visitDelivery()
  if (!bot) return res.status(503).end()

  const now = Date.now()
  const previous = readJourney(req, bot.token, now)
  if (previous ? limited('edit:' + previous.message, 180)
    : limited('new:' + rateKey(req, bot.token), 6) || limited('all', 60))
    return res.status(429).end()

  const visit = mergeVisit(previous, update, nextVisitNumber(req), now)
  const project = postHogProject()
  if (!project || req.body.replayConsent !== true) delete visit.replay
  if (!project) delete visit.visitor
  const { text, links } = report(visit, req.headers['user-agent'] ?? '', project)
  const location = alertLocation(req.headers, req.body.locationConsent)
  const message = await notify(bot, text, { location, links, messageId: previous?.message })
  if (!message) return res.status(502).end()
  visit.message = message
  saveJourney(req, res, bot.token, visit)
  res.status(204).end()
}
