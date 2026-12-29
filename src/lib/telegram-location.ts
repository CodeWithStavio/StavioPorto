import type { IncomingHttpHeaders } from 'node:http'

const countries = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' })
const validCity = new RegExp(String.raw`^(?=.*\p{L})[\p{L}\p{M}\d .'’()-]{1,80}$`, 'u')

function cityName(raw: string | null | undefined) {
  if (!raw || raw.length > 512) return
  try {
    const city = decodeURIComponent(raw).trim()
    // Keep malformed headers, control characters and injected links out of alerts.
    if (validCity.test(city)) return city
  } catch {
    // A bad city should never prevent country-only reporting or message delivery.
  }
}

export function alertLocation(headers: Headers | IncomingHttpHeaders, consent: unknown) {
  if (consent !== true) return
  const get = (name: string) => {
    const value = headers instanceof Headers ? headers.get(name) : headers[name]
    return typeof value === 'string' ? value : undefined
  }
  if (get('dnt') === '1' || get('sec-gpc') === '1') return

  // Never look up an address externally or accept a location from the request body.
  const vercel = process.env.VERCEL === '1'
  if (!vercel && process.env.VISIT_TRUST_CLOUDFLARE !== 'true') return
  const code = get(vercel ? 'x-vercel-ip-country' : 'cf-ipcountry')
  if (!code || !/^[A-Z]{2}$/.test(code) || code === 'ZZ') return
  const country = countries.of(code)
  if (!country) return
  const city = vercel ? cityName(get('x-vercel-ip-city')) : undefined
  return city && city !== country ? city + ', ' + country : country
}

// Telegram measures entity offsets in UTF-16, just like JavaScript strings.
export function telegramText(text: string, location?: string) {
  if (!location) return { text }
  const firstLine = text.indexOf('\n')
  const end = firstLine < 0 ? text.length : firstLine
  const prefix = text.slice(0, end) + '\n📍 '
  const body = prefix + location + ' (approx.)' + text.slice(end)
  return {
    text: body.length > 4096 ? body.slice(0, 4095) + '…' : body,
    entities: [{
      type: 'text_link',
      offset: prefix.length,
      length: location.length,
      url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(location),
    }],
  }
}
