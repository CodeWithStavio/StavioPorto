import 'server-only'
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import type { NextApiRequest, NextApiResponse } from 'next'

const name = 'stavio_visit'
const idleSeconds = 1800

function sign(value: string, key: string) {
  return createHmac('sha256', key).update('stavio-cookie-v1:' + value).digest('base64url')
}

function setCookie(req: NextApiRequest, res: NextApiResponse, value: string) {
  const secure = req.headers.origin?.startsWith('https://') ? '; Secure' : ''
  res.setHeader('Set-Cookie',
    name + '=' + value + '; Path=/api/visits; HttpOnly; SameSite=Strict; Max-Age=' +
    (value ? idleSeconds : 0) + secure,
  )
}

export function forgetCookie(req: NextApiRequest, res: NextApiResponse) {
  setCookie(req, res, '')
}

// A short-lived random reference groups page alerts across reloads and tabs.
// Never put an IP, email, browser ID or Telegram credential into the cookie.
export function visitCookie(req: NextApiRequest, res: NextApiResponse, key: string) {
  const now = Math.floor(Date.now() / 1000)
  const match = /^([a-f0-9]{12})\.(\d{10})\.([\w-]{43})$/.exec(req.cookies[name] ?? '')
  const valid = match && Number(match[2]) > now &&
    timingSafeEqual(Buffer.from(match[3]), Buffer.from(sign(match[1] + '.' + match[2], key)))
  const id = match && valid ? match[1] : randomBytes(6).toString('hex')
  return {
    id,
    returning: Boolean(valid),
    renew() {
      const value = id + '.' + (now + idleSeconds)
      setCookie(req, res, value + '.' + sign(value, key))
    },
  }
}
