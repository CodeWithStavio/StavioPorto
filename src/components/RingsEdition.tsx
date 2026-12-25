'use client'
import Link from 'next/link'

import { useSyncExternalStore } from 'react'
import { Arrow } from './Shared'

// The edition is part of the destination, including direct links to the demo.
// replaceState does not emit hashchange, so notify all readers on a tab switch.
function subscribe(refresh: () => void) {
  const events = ['hashchange', 'popstate', 'rings-edition']
  events.forEach((event) => window.addEventListener(event, refresh))
  return () => events.forEach((event) => window.removeEventListener(event, refresh))
}
const isGym = () => /^#gym-crm(?:$|-)/.test(window.location.hash)
const server = () => false
export function useGymEdition() {
  return useSyncExternalStore(subscribe, isGym, server)
}
export function switchRingsEdition(gym: boolean) {
  history.replaceState(
    history.state,
    '',
    location.pathname + location.search + (gym ? '#gym-crm' : ''),
  )
  window.dispatchEvent(new Event('rings-edition'))
}
export function CaseLinks({ rings }: { rings: boolean }) {
  const gym = useGymEdition()
  const prefix = rings && gym ? '#gym-crm-' : '#'
  return (
    <div>
      <Link href={prefix + 'notes'}>My role</Link>
      <Link href={prefix + 'interface'}>
        Try demo <Arrow dir="down" />
      </Link>
    </div>
  )
}
