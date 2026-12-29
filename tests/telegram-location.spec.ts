import { expect, test } from '@playwright/test'
import { alertLocation, telegramText } from '../src/lib/telegram-location'

const sample = { 'x-vercel-ip-city': 'S%C3%A3o%20Paulo', 'x-vercel-ip-country': 'BR' }
const original = { vercel: process.env.VERCEL, cloudflare: process.env.VISIT_TRUST_CLOUDFLARE }

test.beforeEach(() => {
  process.env.VERCEL = '1'
  delete process.env.VISIT_TRUST_CLOUDFLARE
})

test.afterEach(() => {
  if (original.vercel === undefined) delete process.env.VERCEL
  else process.env.VERCEL = original.vercel
  if (original.cloudflare === undefined) delete process.env.VISIT_TRUST_CLOUDFLARE
  else process.env.VISIT_TRUST_CLOUDFLARE = original.cloudflare
})

test('visit and contact headers produce the same approximate location', () => {
  expect(alertLocation(sample, true)).toBe('São Paulo, Brazil')
  expect(alertLocation(new Headers(sample), true)).toBe('São Paulo, Brazil')
  for (const city of [undefined, '%EE', 'Fake%0AMessage', 'a'.repeat(90), ['A', 'B']]) {
    expect(alertLocation({ 'x-vercel-ip-country': 'SA', 'x-vercel-ip-city': city }, true))
      .toBe('Saudi Arabia')
  }
  for (const code of ['', 'XX', 'ZZ', 'AE,US', '123']) {
    expect(alertLocation({ ...sample, 'x-vercel-ip-country': code }, true)).toBeUndefined()
  }
})

test('location requires explicit permission and a trusted source', () => {
  for (const consent of [false, undefined, 'true', 1]) {
    expect(alertLocation(sample, consent)).toBeUndefined()
  }
  expect(alertLocation({ ...sample, dnt: '1' }, true)).toBeUndefined()
  expect(alertLocation(new Headers({ ...sample, 'sec-gpc': '1' }), true)).toBeUndefined()
  delete process.env.VERCEL
  const forwarded = { ...sample, 'cf-ipcountry': 'SY' }
  expect(alertLocation(forwarded, true)).toBeUndefined()
  process.env.VISIT_TRUST_CLOUDFLARE = 'true'
  expect(alertLocation(forwarded, true)).toBe('Syria')
})

test('the only map query is the place name, including in edited alerts', () => {
  const text = 'New visit · abc\nIP 192.0.2.1\nTest 🏠'
  expect(telegramText(text)).toEqual({ text })
  for (const source of [text, text + '\nScrolled 90%', 'New portfolio email\nPrivate enquiry']) {
    const place = 'Dubai, United Arab Emirates'
    const alert = telegramText(source, place)
    const link = alert.entities![0]
    expect(alert.text.slice(link.offset, link.offset + link.length)).toBe(place)
    expect(alert.text).toContain('(approx.)')
    expect(alert.text).toContain(source.slice(source.indexOf('\n')))
    expect(link.url).toBe('https://www.google.com/maps/search/?api=1&query=Dubai%2C%20United%20Arab%20Emirates')
  }
})
