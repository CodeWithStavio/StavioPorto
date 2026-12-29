import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { isIP } from 'node:net'
import type { NextApiRequest } from 'next'
import { projects } from '@/constants'
import { pages } from './seo.config'
import { sections, visitLifetime, type VisitPage } from './visit'
import type { Bot } from './telegram'

const titles = new Map(pages.map((page) => [page.path, page.path === '/' ? 'Home' : page.name]))
const allowed = new Set([...Object.values(sections), ...projects.map((p) => p.slug), 'Résumé download'])

export function parsePages(value: unknown): VisitPage[] | null {
  if (!Array.isArray(value) || !value.length || value.length > titles.size) return null
  const result: VisitPage[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') return null
    const { path, sections, scroll } = item
    if (
      !titles.has(path) || result.some((page) => page.path === path) ||
      !Array.isArray(sections) || sections.length > 16 ||
      !sections.every((section) => allowed.has(section)) ||
      !Number.isInteger(scroll) || scroll < 0 || scroll > 100
    ) return null
    result.push({ path, sections: Array.from(new Set<string>(sections)), scroll })
  }
  return result
}

export function clientAddress(req: NextApiRequest) {
  // Direct connections cannot be trusted to supply their own forwarding headers.
  const ip = process.env.VERCEL === '1'
    ? req.headers['x-vercel-forwarded-for'] ?? req.headers['x-real-ip']
    : process.env.VISIT_TRUST_CLOUDFLARE === 'true'
      ? req.headers['cf-connecting-ip']
      : req.socket.remoteAddress
  if (typeof ip !== 'string' || !isIP(ip.trim())) return 'unavailable'
  return ip.trim().replace(/^::ffff:(?=\d+\.)/i, '')
}

function deviceLabel(ua: string) {
  const browser = /Edg[AiOS]*\//.test(ua) ? 'Edge'
    : /Firefox|FxiOS/.test(ua) ? 'Firefox'
    : /Chrome|CriOS/.test(ua) ? 'Chrome'
    : /Safari/.test(ua) ? 'Safari' : 'Other browser'
  const system = /iPhone|iPad|iPod/.test(ua) ? 'iOS'
    : /Android/.test(ua) ? 'Android'
    : /Windows/.test(ua) ? 'Windows'
    : /Macintosh/.test(ua) ? 'macOS'
    : /Linux/.test(ua) ? 'Linux' : 'Unknown OS'
  return browser + ' · ' + system
}

export function report(views: VisitPage[], ip: string, ua: string, started: number, label: string) {
  const lines = views.map(({ path, sections, scroll }) => {
    const labels = sections.map((s) => projects.find((p) => p.slug === s)?.title ?? s)
    return [
      titles.get(path) + ' · ' + (scroll ? 'Scrolled ' + (scroll === 1 ? '<10' : scroll) + '%' : 'No scroll recorded'),
      ...(labels.length ? ['   ' + labels.join(' → ')] : []),
    ].join('\n')
  })
  const title = 'Portfolio visit · ' + titles.get(views[0].path)
  const text = [
    label,
    new Date(started).toISOString(),
    'IP ' + ip + ' · ' + deviceLabel(ua),
    '',
    ...lines,
  ].join('\n')
  return { title, text: text.length > 4000 ? text.slice(0, 3999) + '…' : text }
}

// Allow updates only to the Telegram message created for this visit. Serverless
// instances need no shared session database, and no contact receipt can be edited.
export function receipt(bot: Bot, id: number, started: number, entry: string, label: string) {
  const record = id + '.' + started + '.' + label
  const signature = createHmac('sha256', bot.token)
    .update(['stavio-visit-v1', bot.chat, entry, record].join(':')).digest('base64url')
  return record + '.' + signature
}

export function readReceipt(bot: Bot, value: unknown, entry: string) {
  if (typeof value !== 'string') return null
  const match = /^(\d{1,15})\.(\d{13})\.((?:New visit|Page refreshed|Page viewed) · [a-f0-9]{12})\.[\w-]{43}$/.exec(value)
  if (!match) return null
  const id = Number(match[1])
  const started = Number(match[2])
  const label = match[3]
  const age = Date.now() - started
  if (!id || age < 0 || age > visitLifetime) return null
  const expected = receipt(bot, id, started, entry, label)
  if (value.length !== expected.length || !timingSafeEqual(Buffer.from(value), Buffer.from(expected))) return null
  return { id, started, label }
}
