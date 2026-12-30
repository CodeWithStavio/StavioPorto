import { expect, test } from '@playwright/test'
import type { NextApiRequest, NextApiResponse } from 'next'
import visits from '../src/pages/api/visits'
import { visitIdle } from '../src/lib/visit'

test('one signed Telegram journey across routes and refreshes, with no email or IP in alerts', async () => {
  const env = { ...process.env }
  const realFetch = global.fetch
  const now = Date.now
  let time = now()
  const messages: { url: string; body: Record<string, unknown> }[] = []
  const cookies: Record<string, string> = {}
  let status = 0
  let issued: string[] = []
  try {
    Object.assign(process.env, {
      VISIT_ALERTS: 'true', TELEGRAM_BOT_TOKEN: '123:mock', TELEGRAM_CHAT_ID: '99',
      NEXT_PUBLIC_POSTHOG_KEY: 'phc_TestOnly0123456789', NEXT_PUBLIC_POSTHOG_REGION: 'eu',
      VERCEL: '1', NEXT_PUBLIC_ENABLE_ANALYTICS: 'true',
    })
    Date.now = () => time
    global.fetch = async (url, init) => {
      messages.push({ url: String(url), body: JSON.parse(String(init?.body)) })
      return Response.json({ ok: true, result: { message_id: 123 } })
    }
    const send = async (path: string, extra = {}, method = 'POST') => {
      const req = {
        method, cookies,
        headers: {
          host: 'local', origin: 'https://local', 'content-type': 'application/json',
          'x-vercel-forwarded-for': '192.0.2.1', 'x-vercel-ip-country': 'AE',
        },
        body: { path, consent: true, locationConsent: true, sections: [], scroll: 20,
          seconds: 4, source: 'LinkedIn', actions: [], ...extra },
      }
      const res = {
        setHeader(key: string, values: string[]) {
          if (key !== 'Set-Cookie') return
          issued = values
          for (const cookie of values) {
            const [name, value] = cookie.split(';')[0].split('=')
            cookies[name] = value
          }
        },
        status(code: number) { status = code; return this },
        end() {},
      }
      await visits(req as unknown as NextApiRequest, res as unknown as NextApiResponse)
      expect(status).toBe(204)
    }
    await send('/', { sections: ['Introduction'] })
    expect(issued[0]).toContain('HttpOnly; SameSite=Strict; Max-Age=1800; Secure')
    await send('/work/rings', { actions: ['demo_used'], scroll: 90, replayConsent: true,
      visitor: '01234567-1111-2222-3333-0123456789ab', replay: '01234567-1234-1111-2222-001122334455' })
    expect(JSON.stringify(messages[1].body.reply_markup)).toContain('https://eu.posthog.com/project/phc_TestOnly0123456789/replay/')
    await send('/work/rings', { actions: ['cv_requested'], messageId: 456 })
    expect(messages.map(m => m.url.split('/').pop())).toEqual(['sendMessage', 'editMessageText', 'editMessageText'])
    const last = messages[2].body
    expect(last.message_id).toBe(123)
    for (const label of ['Home', 'Rings', '90%', 'CV requested', 'Demo used', 'United Arab Emirates', '~12s']) {
      expect(last.text).toContain(label)
    }
    expect(JSON.stringify(last)).not.toMatch(/192\.0\.2\.1|Watch replay/)
    time += visitIdle
    await send('/about')
    expect(messages[3].url).toMatch(/sendMessage$/)
    expect(messages[3].body.text).toContain('Visit #2')
    expect(messages[3].body.text).not.toContain('Rings')
    cookies.stavio_visit = 'x' + cookies.stavio_visit.slice(1)
    await send('/work')
    expect(messages[4].url).toMatch(/sendMessage$/)
    await send('/', {}, 'DELETE')
    expect(cookies).toEqual({ stavio_visit: '', stavio_count: '' })
    expect(messages).toHaveLength(5)
  } finally {
    global.fetch = realFetch
    Date.now = now
    process.env = env
  }
})
