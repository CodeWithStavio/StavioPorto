import 'server-only'
import { telegramBot } from './telegram'
import type { PostHogProject } from './visit'

export function measurementId() {
  if (process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'false') return
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ||
    (process.env.VERCEL_ENV === 'production' ? 'G-61BR1FZRPZ' : '')
  if (/^G-[A-Z0-9]+$/.test(id) && id !== 'G-XXXXXXXXXX') return id
}

export function postHogProject(): PostHogProject | undefined {
  if (process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'false') return
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim()
  const region = process.env.NEXT_PUBLIC_POSTHOG_REGION?.trim() || 'us'
  if (!key && process.env.VERCEL_ENV === 'production') {
    // Public browser ingestion token, scoped to the Stavio production project.
    return { key: 'phc_zRBnFxiJo95T3RXJumDMUyquwhYo75AE5R5Rat4MFHRb', region: 'us', id: '858446' }
  }
  // Only public project tokens. A personal API key must never reach the client.
  if (key && /^phc_[a-zA-Z0-9_-]{16,96}$/.test(key) && (region === 'us' || region === 'eu'))
    return { key, region }
}

export function visitDelivery() {
  const enabled = process.env.VISIT_ALERTS ?? String(process.env.VERCEL_ENV === 'production')
  return enabled === 'true' ? telegramBot() : null
}
