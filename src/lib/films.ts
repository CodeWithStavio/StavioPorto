import { filmEditions, projects } from '@/constants'

// Each description follows the actual film, including the independent CRM cut.
const cuts: Record<string, { name: string; scenes: [string, string, string] }> = {
  rings: {
    name: 'Rings member app',
    scenes: [
      'A Riyadh map highlights gyms alongside filters for bodybuilding, CrossFit and boxing.',
      'A member books a Yoga Flow session at Harbor Fitness and sees the confirmation.',
      'The membership screen shows credits used and options to upgrade or add credits.',
    ],
  },
  'rings-crm': {
    name: 'Rings gym CRM',
    scenes: [
      'A bar chart and a circular breakdown compare sources of gym revenue.',
      'The hourly chart highlights the busiest time of day.',
      'A weekly profit and loss report breaks the totals down by day and category.',
    ],
  },
  'two-connect': {
    name: 'Two Connect order tracking',
    scenes: [
      'The Arabic dashboard pairs an order status gauge with a trend chart.',
      'The order timeline shows where NetSuite failed to find the item code LAMP-042.',
      'English and Arabic views of the same report show how the layout changes direction.',
    ],
  },
  head2toes: {
    name: 'Head2Toes mobile checkout',
    scenes: [
      'The storefront groups beauty products into skincare, nails, hair and body care.',
      'A shopper opens the Bubbles Only nail polish details and adds the product to the bag.',
      'The checkout shows two items, a coupon field and the final total in AED.',
    ],
  },
  'ee-institution': {
    name: 'EE-Institution student CRM',
    scenes: [
      'The Excellent English timetable displays classes across the week.',
      'Staff requests move through the queue to the forwarded stage.',
      'The Conversation Club record brings course progress and fee details together.',
    ],
  },
  offerly: {
    name: 'Offerly cardholder offers',
    scenes: [
      'A group of brand logos shows which retailers offer discounts to cardholders.',
      'A map highlights nearby offers around Mayfair in London.',
      'The wallet shows the selected bank card and the option to add another.',
    ],
  },
  gatecar: {
    name: 'GateCar fleet reservations',
    scenes: [
      'The fleet schedule flags an overlap for Sedan 07 and shows a free slot from 14:00 to 18:00.',
      'Staff reserve the car for four hours at Terminal 1.',
      'The rental record follows the keys from pickup through the car’s return.',
    ],
  },
  acelounge: {
    name: 'AceLounge table service',
    scenes: [
      'A second cappuccino brings the order at table 08 to €21.',
      'The kitchen checks off all four items and marks the table as served.',
      'The cashier takes payment and stamps the itemised receipt as paid.',
    ],
  },
  divvy: {
    name: 'Divvy shared expenses',
    scenes: [
      'Three friends spend $156 on accommodation, dinner and a taxi.',
      'The chart changes from each friend’s contribution to three equal shares of $52.',
      'Omar repays Maya $2 and Lea repays her $36, settling the trip.',
    ],
  },
  wave: {
    name: 'Wave voice and news analysis',
    scenes: [
      'A museum director announces a Friday opening in a recorded interview.',
      'The English and Arabic transcripts say Friday, but a museum bulletin moves the opening to Sunday.',
      'Separate checks identify a human voice and a misleading claim.',
    ],
  },
  fuse: {
    name: 'FUSE payment review',
    scenes: [
      'A wallet with $1,000 receives a $185 QR payment request for headphones.',
      'The wallet flags an unusually large first purchase from this seller for review.',
      'Approval leaves $815 available and records $185 against the $300 spending budget for wants.',
    ],
  },
}

export const films = projects.flatMap((project) =>
  filmEditions(project).map((edition) => ({
    starts: project.editions ? [0, 3.2, 7.2] : [0, 4, 8],
    ...cuts[edition.folder],
    slug: edition.folder,
    project,
    edition,
    base: '/assets/' + edition.folder + '/',
  })),
)
export type Film = (typeof films)[number]
