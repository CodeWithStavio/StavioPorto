'use client'

import { useEffect, useState } from 'react'
import type { FeaturedProject, IllustratedProject } from '@/constants'
import { Label } from './Shared'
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
    instruction:
      'Edit table 08, send the ticket to the kitchen and take payment. Switch tables to follow other orders.',
  },
  divvy: {
    title: 'Split a weekend trip',
    View: Divvy,
    instruction:
      'Three friends shared three expenses. Change who paid for dinner, then settle the trip with the fewest transfers.',
  },
  wave: {
    title: 'One story, two checks',
    View: Wave,
    instruction:
      'Switch the voice or reported day. Compare the transcript with the bulletin. The clips and results are simulated.',
  },
  fuse: {
    title: 'Would this payment clear?',
    View: Fuse,
    instruction:
      'Choose a wallet payment, review a flagged purchase and see how spending changes the monthly plan. No money moves.',
  },
  gatecar: {
    title: 'Book a fleet vehicle',
    View: GateCar,
    instruction:
      'Choose a pickup time on the schedule. Try an overlapping reservation, then find a free car and take it through return.',
  },
  rings: { title: 'Anatomy of a booking', View: Architecture },
  'two-connect': {
    title: 'Seven stores in 3D',
    View: StoreReport,
    notes: [
      [
        '49 towers',
        'Each row represents a store and each column a day. Tower height shows the selected count relative to the busiest store and day for that metric.',
      ],
      [
        'Read the spike',
        'Select Failed, then jump to the peak. Clay House accounts for 24 of the week’s 91 failures. The same store processed just 101 of the week’s 4,534 orders that day.',
      ],
      [
        'Switch language',
        'The report keeps the same store and date in Arabic and English. The controls and timeline reverse direction while the 3D positions remain stable.',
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
    title: 'Reschedule a class',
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
    const target = ['interface', 'notes'].find((name) => location.hash === prefix + name)
    if (!target) return
    const frame = requestAnimationFrame(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [gym, item.slug])
  const [run, setRun] = useState(0)
  const { title, View, notes, instruction }: Study =
    item.slug === 'rings' && gym
      ? { title: 'Inside the gym CRM', View: GymReport }
      : studies[item.slug]
  return (
    <section id="interface" className="block architecture" aria-label="Interactive demo">
      <div className="demo-head">
        <Label code={instruction ? '01' : '02'}>Interactive demo</Label>
        {(instruction || notes || View === TeachingSchedule || View === GymReport) && (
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
