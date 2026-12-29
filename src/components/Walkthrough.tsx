'use client'

import { useEffect, useState } from 'react'
import type { FeaturedProject, IllustratedProject } from '@/constants'
import Link from 'next/link'
import { Arrow } from './Shared'
import Architecture from './Architecture'
import TeachingSchedule from './demos/TeachingSchedule'
import GymReport from './demos/GymReport'
import { useGymEdition } from './RingsEdition'
import StoreReport from './demos/StoreReport'
import ShadeStudio from './demos/ShadeStudio'
import OfferMap from './demos/OfferMap'

import AceLounge from './demos/AceLounge'
import Divvy from './demos/Divvy'
import Wave from './demos/Wave'
import Fuse from './demos/Fuse'
import GateCar from './demos/GateCar'
import './demos/simulations.css'
import './demos/crm.css'

type CaseStudy = FeaturedProject | IllustratedProject
type Study = {
  instruction?: string
  title: string
  View: React.ComponentType
  notes?: [string, string][]
}
const studies: Record<CaseStudy['slug'], Study> = {
  acelounge: {
    title: 'From table to till',
    View: AceLounge,
    instruction: 'Edit a table’s order, send it to the kitchen and take payment.',
  },
  divvy: {
    title: 'Split a weekend trip',
    View: Divvy,
    instruction: 'Change who paid for dinner and see who owes whom.',
  },
  wave: {
    title: 'One story, two checks',
    View: Wave,
    instruction:
      'Change the speaker or the date to test two independent verdicts. Simulated results.',
  },
  fuse: {
    title: 'Review a payment',
    View: Fuse,
    instruction: 'Approve or decline a flagged purchase and check the wallet balance.',
  },
  gatecar: {
    title: 'Book a fleet vehicle',
    View: GateCar,
    instruction: 'Pick a time, resolve any overlap and follow the car through return.',
  },
  rings: { title: 'Book a class', View: Architecture },
  'two-connect': {
    title: 'Investigate a failed order',
    View: StoreReport,
    notes: [
      [
        'Compare stores',
        'Choose a store and day, then switch between orders, failures and pending orders. The selection stays in place.',
      ],
      [
        'Read the spike',
        'Before the retry, Clay House accounted for 24 of the week’s 91 failures. The same store processed just 101 of the week’s 4,534 orders that day.',
      ],
      [
        'Check the invoice',
        'A retry cannot fix a missing item. Check the mapping for LAMP-042 first, then export the full week to compare all seven stores.',
      ],
    ],
  },
  head2toes: {
    title: 'Try a manicure',
    View: ShadeStudio,
    notes: [
      [
        'A virtual fitting',
        'This portfolio concept lets shoppers try a colour before checkout. Pick a bottle, then select an individual nail to add an accent.',
      ],
      [
        'On-device detection',
        'The sample hand has fitted outlines. For a personal photo, a small segmentation model finds each nail in a browser worker. A close-up with separated fingers works best.',
      ],
      [
        'Light and texture',
        'The preview uses the light and shadows in the original photo. The finish controls how much of the reflection shows through the polish.',
      ],
    ],
  },
  'ee-institution': {
    title: 'Manage a teaching week',
    View: TeachingSchedule,
  },
  offerly: {
    title: 'Compare card savings',
    View: OfferMap,
    notes: [
      [
        'Match the card',
        'The useful detail is the card product that qualifies for an offer. The filter only needs an identifier for that product.',
      ],
      [
        'Filter locations',
        'A brand can run an offer at just one branch. I’d match participating branches first and then measure distance to each location.',
      ],
      [
        'Update both views',
        'The result count and list in this demo use the same filtered set. Try shrinking the radius to 100 metres to see the empty state.',
      ],
    ],
  },
}

export default function Walkthrough({ item }: { item: CaseStudy }) {
  const gym = useGymEdition()
  useEffect(() => {
    // The phone and CRM galleries have different heights. Align the anchor
    // only once the linked edition has rendered.
    const prefix = item.slug === 'rings' && gym ? '#gym-crm-' : '#'
    const target = ['interface', 'notes', 'screens'].find((name) => location.hash === prefix + name)
    if (!target) return
    // Client navigation can insert the demo styles after the first layout.
    // Keep the anchor aligned while they load, until the visitor takes over.
    const controller = new AbortController()
    const { signal } = controller
    let frame = 0
    const align = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!signal.aborted && location.hash === prefix + target)
          document.getElementById(target)?.scrollIntoView({ behavior: 'instant' })
      })
    }
    document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]').forEach((sheet) => {
      if (!sheet.sheet) sheet.addEventListener('load', align, { once: true, signal })
    })
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown'])
      window.addEventListener(event, () => controller.abort(), { passive: true, signal })
    align()
    return () => {
      controller.abort()
      cancelAnimationFrame(frame)
    }
  }, [gym, item.slug])
  const [run, setRun] = useState(0)
  const { title, View, notes, instruction }: Study =
    item.slug === 'rings' && gym
      ? { title: 'Clear the waitlist', View: GymReport }
      : studies[item.slug]
  const prompt =
    View === TeachingSchedule
      ? 'Record attendance or move a lesson to an open slot.'
      : View === StoreReport
        ? 'Match the lamp to its NetSuite record and retry the invoice.'
        : View === GymReport
          ? 'Assign a larger studio to each overbooked class.'
          : View === Architecture
            ? 'Choose a class and extras within six demo credits.'
            : null
  return (
    <section id="interface" className="block architecture" aria-label="Interactive demo">
      <div className="demo-head">
        <Link
          className="demo-overview"
          href={item.slug === 'rings' && gym ? '#gym-crm-overview' : '#overview'}
        >
          <Arrow dir="top" /> {item.title} overview
        </Link>
        {(instruction || notes || prompt) && (
          <button className="restart" onClick={() => setRun(run + 1)} aria-label="Reset demo">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7" />
            </svg>
            Reset
          </button>
        )}
      </div>
      <div className="rise" key={title}>
        <h2>
          {title}
          {!title.endsWith('?') && <i className="period" />}
        </h2>
        {View === ShadeStudio && (
          <p className="demo-cue">Portfolio concept · Photos stay on your device.</p>
        )}
        {prompt && <p className="demo-cue">{prompt}</p>}
        {View === OfferMap && (
          <p className="demo-cue">Choose a merchant and compare both cards on the same bill.</p>
        )}
        {instruction ? (
          <>
            <p className="sim-intro">{instruction}</p>
            <div className={'simulation sim-' + item.slug}>
              <View key={run} />
            </div>
            <div className="sim-caption">Sample data · Changes stay on this page</div>
          </>
        ) : (
          <View key={run} />
        )}
        {notes && (
          <details className="engineering-notes">
            <summary>
              Engineering notes <b aria-hidden="true" />
            </summary>
            <ol>
              {notes.map(([heading, body], i) => (
                <li key={heading}>
                  <span className="micro">0{i + 1}</span>
                  <h3>{heading}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </section>
  )
}
