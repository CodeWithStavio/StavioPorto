'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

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
export function PageAnchor({
  target,
  className,
  label,
  children,
}: {
  target: 'top' | 'main'
  className: string
  label?: string
  children: React.ReactNode
}) {
  const gym = useGymEdition()
  const path = usePathname()
  const href = path === '/work/rings' && gym ? '#gym-crm-overview' : '#' + target
  return (
    <a className={className} href={href} aria-label={label}>
      {children}
    </a>
  )
}
export function CaseLinks({ rings, screens }: { rings: boolean; screens: boolean }) {
  const gym = useGymEdition()
  const prefix = rings && gym ? '#gym-crm-' : '#'
  return (
    <div>
      {screens && <Link href={prefix + 'screens'}>Screens</Link>}
      <Link href={prefix + 'notes'}>My role</Link>
      <Link href={prefix + 'interface'}>
        {rings && gym ? 'Explore report' : 'Try demo'} <Arrow dir="down" />
      </Link>
    </div>
  )
}
