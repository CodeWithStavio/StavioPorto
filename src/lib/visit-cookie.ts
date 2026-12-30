import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import type { NextApiRequest, NextApiResponse } from 'next'
import { visitIdle, visitLifetime, type VisitUpdate, type VisitAction } from './visit'

// Only the server can issue an edit target. Keep the bounded history in the
// signed first-party cookie so a different serverless instance can resume it.
export type Journey = {
  message: number
  started: number
  updated: number
  number: number
  source: VisitUpdate['source']
  campaign?: string
  visitor?: string
  replay?: string
  actions: VisitAction[]
  seconds: number
  recent: { path: string; sections: string[]; scroll: number; seconds: number }[]
}
const name = 'stavio_visit'
const counter = 'stavio_count'
const month = 30 * 86400

function cookie(req: NextApiRequest, key: string, value: string, age: number) {
  const secure = req.headers.origin?.startsWith('https://') ? '; Secure' : ''
  return key + '=' + value + '; Path=/api/visits; HttpOnly; SameSite=Strict; Max-Age=' +
    age + secure
}

export function forgetCookie(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Set-Cookie', [name, counter].map((key) => cookie(req, key, '', 0)))
}

function sign(value: string, key: string) {
  return createHmac('sha256', key).update('stavio-journey-v2:' + value).digest('base64url')
}

export function readJourney(req: NextApiRequest, key: string, now: number): Journey | undefined {
  const match = /^([\w-]{1,3600})\.([\w-]{43})$/.exec(req.cookies[name] ?? '')
  if (!match || !timingSafeEqual(Buffer.from(match[2]), Buffer.from(sign(match[1], key)))) return
  const visit = JSON.parse(Buffer.from(match[1], 'base64url').toString('utf8')) as Journey
  if (now - visit.updated < visitIdle && now - visit.started < visitLifetime) return visit
}

export function nextVisitNumber(req: NextApiRequest) {
  const value = req.cookies[counter]
  return value && /^\d{1,5}$/.test(value) ? Math.min(99999, Number(value) + 1) : 1
}

export function saveJourney(req: NextApiRequest, res: NextApiResponse, key: string, visit: Journey) {
  const value = Buffer.from(JSON.stringify(visit)).toString('base64url')
  res.setHeader('Set-Cookie', [
    cookie(req, name, value + '.' + sign(value, key), visitIdle / 1000),
    cookie(req, counter, String(visit.number), month),
  ])
}
