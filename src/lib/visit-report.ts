import 'server-only'
import { createHmac } from 'node:crypto'
import { isIP } from 'node:net'
import type { NextApiRequest } from 'next'
import { projects } from '@/constants'
import { pages } from './seo.config'
import { actions, jobTag, sections, visitSources, type PostHogProject, type VisitUpdate } from './visit'
import type { Journey } from './visit-cookie'

const titles = new Map(pages.map(page => [page.path, page.path === '/' ? 'Home' : page.name]))
const allowed = new Set([...Object.values(sections), ...projects.map(p => p.slug)])
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

export function parseUpdate(body: unknown): VisitUpdate | undefined {
  if (typeof body !== 'object' || !body) return
  const { path, sections, scroll, seconds, source, campaign, actions: events, visitor, replay } = body as VisitUpdate
  if (
    !titles.has(path) || !Array.isArray(sections) || sections.length > 16 ||
    !sections.every(item => allowed.has(item)) ||
    !Number.isInteger(scroll) || scroll < 0 || scroll > 100 ||
    !Number.isInteger(seconds) || seconds < 0 || seconds > 120 ||
    !visitSources.includes(source) || (campaign !== undefined && (typeof campaign !== 'string' || !jobTag.test(campaign))) ||
    !Array.isArray(events) || events.length > Object.keys(actions).length ||
    !events.every(item => typeof item === 'string' && Object.hasOwn(actions, item)) ||
    [visitor, replay].some(id => id !== undefined && (typeof id !== 'string' || !uuid.test(id)))
  ) return
  return { path, sections, scroll, seconds, source, campaign, actions: events, visitor, replay }
}

// Only short-lived rate-limit keys, never an address in the alert or cookie.
export function rateKey(req: NextApiRequest, key: string) {
  const ip = process.env.VERCEL === '1'
    ? req.headers['x-vercel-forwarded-for'] ?? req.headers['x-real-ip']
    : process.env.VISIT_TRUST_CLOUDFLARE === 'true'
      ? req.headers['cf-connecting-ip']
      : req.socket.remoteAddress
  const value = typeof ip === 'string' && isIP(ip.trim()) ? ip.trim() : 'unavailable'
  return createHmac('sha256', key).update('rate:' + value).digest('hex')
}

function deviceLabel(ua: string) {
  const browser = /Edg[AiOS]*\//.test(ua) ? 'Edge'
    : /Firefox|FxiOS/.test(ua) ? 'Firefox'
    : /Chrome|CriOS/.test(ua) ? 'Chrome'
    : /Safari/.test(ua) ? 'Safari' : 'Other browser'
  const system = /iPhone|iPad|iPod/.test(ua) ? 'iOS'
    : /Android/.test(ua) ? 'Android'
    : /Windows/.test(ua) ? 'Windows'
    : /Macintosh/.test(ua) ? 'macOS' : 'Other OS'
  return browser + ' · ' + system
}

export function mergeVisit(previous: Journey | undefined, update: VisitUpdate, number: number, now: number) {
  const visit: Journey = previous ?? {
    message: 0, started: now, updated: now, number, source: update.source,
    campaign: update.campaign, actions: [], seconds: 0, recent: [],
  }
  visit.updated = now
  visit.visitor = update.visitor ?? visit.visitor
  visit.replay = update.replay ?? visit.replay
  visit.actions = Array.from(new Set([...visit.actions, ...update.actions]))
  const existing = visit.recent.find(row => row.path === update.path)
  const page = existing ?? { path: update.path, sections: [], scroll: 0, seconds: 0 }
  page.scroll = Math.max(page.scroll, update.scroll)
  page.seconds += update.seconds
  visit.seconds += update.seconds
  page.sections = Array.from(new Set([...page.sections, ...update.sections])).slice(-6)
  // Eight recent pages plus six fixed section labels per page fit the cookie
  // and Telegram's message limit. Keep visit-wide actions and time separately.
  visit.recent = [...visit.recent.filter(row => row !== page), page].slice(-8)
  return visit
}

function duration(seconds: number) {
  return seconds < 60 ? seconds + 's' : Math.floor(seconds / 60) + 'm ' + seconds % 60 + 's'
}

export function report(visit: Journey, ua: string, project?: PostHogProject) {
  const lines = visit.recent.map(({ path, sections, scroll, seconds }) => {
    const labels = sections.map(s => projects.find(p => p.slug === s)?.title ?? s)
    const depth = scroll ? ' · ' + (scroll === 1 ? '<10' : scroll) + '% scroll' : ''
    return (titles.get(path) ?? 'Portfolio') + ' · ' + duration(seconds) + depth +
      (labels.length ? '\n   ' + labels.join(' → ') : '')
  })
  const intent = visit.actions.some(event => ['cv_requested', 'whatsapp_clicked', 'contact_sent', 'email_clicked'].includes(event))
  const engagement = intent ? 'High' : visit.seconds >= 30 || visit.actions.includes('demo_used') ? 'Engaged' : 'Browsing'
  const text = [
    (visit.number > 1 ? 'Returning browser · Visit #' + visit.number : 'New portfolio visit'),
    deviceLabel(ua) + ' · ' + visit.source + (visit.campaign ? ' · ' + visit.campaign : ''),
    new Date(visit.started).toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
    '', 'Recent pages', ...lines,
    ...(visit.actions.length ? ['', visit.actions.map(key => actions[key]).join(' · ')] : []),
    '', 'Active ~' + duration(visit.seconds) + ' · ' + engagement,
  ].join('\n')
  const links: { text: string; url: string }[] = []
  if (project) {
    const base = 'https://' + project.region + '.posthog.com/project/' + (project.id ?? project.key)
    if (visit.replay) links.push({ text: 'Watch replay', url: base + '/replay/' + visit.replay })
    if (visit.visitor) links.push({ text: 'Visit history', url: base + '/person/' + visit.visitor })
  }
  return { text, links }
}
