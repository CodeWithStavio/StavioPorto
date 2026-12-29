export const profile = {
  name: 'Mustafa Alhassny',
  fullName: 'Mustafa Ayman Alhassny',
  github: 'CodeWithStavio',
  title: 'Tech Lead & Full-Stack Engineer',
  portrait: '/assets/Me.webp',
  email: 'contact@stavio.dev',
  whatsapp: '+971505374230',
  bio: 'I build React Native apps and web tools for teams that run stores, gyms and schools.',
  opportunities:
    'I’m open to full-stack engineering roles, AI/ML internships and freelance projects.',
}
export const socials = [
  ['LinkedIn', 'https://www.linkedin.com/in/mustafaalhassny'],
  ['GitHub', 'https://github.com/' + profile.github],
  ['Instagram', 'https://www.instagram.com/mustafa_alhasan_'],
]

export type Edition = {
  folder: string
  name: string
  description: string
  contribution: string
  portrait?: boolean
  storeListing?: boolean
  sample?: boolean
  shots: [string, string][]
}
export type Project = {
  slug: string
  revised: string
  title: string
  field: string
  subject: string
  role: string
  category: 'Commercial' | 'Research' | 'Independent'
  summary: string
  story: [string, string][]
  tools: string[]
  editions?: Edition[]
  image?: string
  imageAlt?: string
  links?: [string, string][]
}
export type FeaturedProject = Project & {
  slug: 'rings' | 'two-connect' | 'head2toes' | 'ee-institution' | 'offerly'
  editions: Edition[]
}
export const featured: FeaturedProject[] = [
  {
    slug: 'rings',
    revised: '2026-12-29',
    title: 'Rings',
    subject: 'Fitness app and gym CRM',
    field: 'Fitness',
    role: 'Tech Lead',
    category: 'Commercial',
    summary:
      'I led development of Rings, a React Native fitness app for Riyadh, and the gym CRM that connects class bookings, NFC check-ins and branch reports.',
    tools: ['React Native', 'Expo', 'APIs', 'NFC', 'CI/CD'],
    story: [
      [
        'Booking a class in Riyadh',
        'Members can find a gym on the Riyadh map and choose a class. Before booking, they can see the time, remaining places and cost in credits. The membership screen shows their balance and renewal date.',
      ],
      [
        'From booking to check-in',
        'A full calendar can hide empty seats. Members check in with NFC, so staff can compare reservations with attendance in the gym CRM. Branch managers can see which classes fill up and when demand peaks.',
      ],
      [
        'Leading the team',
        'At Brand in Mark, I led the team behind Rings and Head2Toes. For Rings, I managed interface design, backend development, server operations and App Store submissions.',
      ],
    ],
    links: [['App Store', 'https://apps.apple.com/sa/app/rings/id6754217429']],
    editions: [
      {
        folder: 'rings',
        portrait: true,
        name: 'Member app',
        contribution:
          'I led the team building a booking flow where members can check availability, choose extras and see the total in credits.',
        description: 'Find a yoga class, check the time and see the cost of extras before booking.',
        sample: true,
        shots: [
          ['gyms', 'Class discovery'],
          ['book', 'Class booking'],
          ['membership', 'Membership credits'],
          ['review', 'Class · 3.45 credits'],
          ['shake', 'With shake · 5.18 credits'],
          ['extras', 'Optional extras'],
        ],
      },
      {
        folder: 'rings-crm',
        name: 'Gym CRM',
        contribution:
          'I worked on the gym tools that connect a room’s timetable to reservations, check-ins and branch performance.',
        description:
          'Gym teams compare bookings with actual attendance and see when classes fill up.',
        sample: true,
        shots: [
          ['sessions', 'Session calendar'],
          ['bookings', 'Booking register'],
          ['branches', 'Branch performance'],
          ['classes', 'Classes & services'],
          ['peaks', 'Peak hours'],
          ['trainers', 'Trainer activity'],
          ['home', 'Branch overview'],
          ['check', 'Member check-ins'],
          ['sources', 'Earnings'],
        ],
      },
    ],
  },
  {
    slug: 'two-connect',
    revised: '2026-12-29',
    title: 'Two Connect',
    subject: 'Order integration dashboard',
    field: 'Commerce',
    role: 'Full-stack developer',
    category: 'Commercial',
    summary:
      'I built the Two Connect dashboard so retailers can trace orders across Zid, Omniful and NetSuite and find out why an invoice failed to sync.',
    tools: ['API integration', 'Order tracking', 'CSV exports', 'GitHub'],
    story: [
      [
        'Follow one order',
        'Zid, Omniful and NetSuite each hold part of an order’s history. I built views that let operators filter orders, follow warehouse events and inspect an integration error before deciding whether to retry.',
      ],
      [
        'Finding the cause of a failed sync',
        'An operator needs to identify the missing SKU. A manager needs to see whether failures recur across stores. I built separate views for operators, managers and administrators.',
      ],
      [
        'Delivery',
        'I worked with backend developers to define the API requirements, integrated authentication and store access, tested workflows and coordinated frontend releases and staging deployments with DevOps.',
      ],
    ],
    editions: [
      {
        folder: 'two-connect',
        name: 'Web',
        contribution:
          'I built a dashboard that helps operations teams trace a failed order across Zid, Omniful and NetSuite before they retry it.',
        description: 'Follow a failed order from the weekly report to a missing item in NetSuite.',
        sample: true,
        shots: [
          ['orders', 'Order journeys'],
          ['stores', 'Connected stores'],
          ['diagnostics', 'Order investigation'],
          ['reporting', 'Management reports'],
          ['health', 'Connection health'],
          ['trend', 'Weekly sync rate'],
        ],
      },
    ],
  },
  {
    slug: 'head2toes',
    revised: '2026-12-29',
    title: 'Head2Toes',
    subject: 'React Native beauty store',
    field: 'Beauty',
    role: 'Tech Lead',
    category: 'Commercial',
    summary:
      'I led the iOS and Android releases of Head2Toes (H2T), a React Native beauty store with Telr checkout and Apple and Google sign-in.',
    tools: ['React Native', 'Expo', 'Telr', 'Apple sign-in', 'Google sign-in'],
    story: [
      [
        'Telr checkout in a React Native app',
        'Shoppers browse makeup and skincare, review their bag and apply discounts before paying. I led delivery of the Expo app, including Telr payments and sign-in with Apple and Google.',
      ],
      [
        'Navigation and store releases',
        'In Head2Toes (H2T), I used a navigation stack for sign-in and onboarding. Once shoppers sign in, five tabs organize the store. Nested navigation keeps profile screens together. I coordinated the App Store and Google Play releases.',
      ],
    ],
    editions: [
      {
        folder: 'head2toes',
        storeListing: true,
        portrait: true,
        contribution:
          'I led the mobile build, integrated Telr checkout and coordinated both app store releases.',
        name: 'Mobile',
        description:
          'Browse skincare and makeup, compare products and apply a discount at checkout.',
        shots: [
          ['play-storefront', 'Storefront'],
          ['play-deals', 'Daily beauty deals'],
          ['play-checkout', 'Cart and checkout'],
          ['play-brands', 'Featured brands'],
          ['play-delivery', 'Delivery'],
          ['play-favorites', 'Favorites'],
        ],
      },
    ],
  },
  {
    slug: 'ee-institution',
    revised: '2026-12-29',
    title: 'EE-Institution',
    subject: 'Student CRM',
    field: 'Education',
    role: 'Full-stack developer',
    category: 'Commercial',
    summary:
      'I built React dashboards and NestJS services for the EE-Institution student CRM, connecting class schedules, attendance, prepaid hours and payments.',
    tools: ['NestJS', 'React', 'CI/CD', 'Self-hosted runners'],
    story: [
      [
        'Tracking prepaid lesson hours',
        'When a teacher marks a student present, the next question is how much lesson time the student has left. I connected the attendance register and prepaid hours in the student CRM so staff can check the balance against the class schedule.',
      ],
      [
        'Roles and releases',
        'Each team sees the information it needs for its part of the process. I also maintained the delivery pipeline on self-hosted runners.',
      ],
    ],
    editions: [
      {
        folder: 'ee-institution',
        name: 'Desktop',
        contribution:
          'I built the React dashboards and NestJS services that let teachers and staff work from the same student record.',
        description:
          'Follow one student from a scheduled lesson to attendance and remaining hours.',
        sample: true,
        shots: [
          ['queue', 'Staff requests'],
          ['week', 'Class schedule'],
          ['progress', 'Course progress'],
          ['attendance', 'Lesson attendance'],
          ['cohorts', 'Group classes'],
          ['hours', 'Hours remaining'],
        ],
      },
    ],
  },
  {
    slug: 'offerly',
    revised: '2026-12-29',
    title: 'Offerly',
    subject: 'Bank card offers map',
    field: 'Rewards',
    role: 'React Native developer',
    category: 'Commercial',
    summary:
      'I designed and shipped Offerly, a React Native app that maps nearby shops and restaurants offering discounts on the bank cards a shopper owns.',
    tools: ['React Native', 'iOS', 'Android'],
    story: [
      [
        'Which card saves more?',
        'The same restaurant can offer a different discount on each card. In the demo, switch cards at The Terrace. On a £45 lunch, the 10% offer saves £4.50 and the 20% offer saves £9. The map also updates which shops qualify.',
      ],
      [
        'From design to review',
        'I designed and shipped Offerly while working as a React Native developer at Brand in Mark. It passed store review on the first submission.',
      ],
    ],
    editions: [
      {
        folder: 'offerly',
        portrait: true,
        contribution:
          'I designed and shipped a React Native map that matches nearby offers to the cards in your wallet.',
        name: 'Mobile',
        description: 'A map shows nearby discounts for the bank cards you already carry.',
        shots: [
          ['deals', 'Bank deals'],
          ['nearby', 'Offer map'],
          ['cards', 'Add cards'],
        ],
      },
    ],
  },
]
export type IllustratedProject = Project & {
  slug: 'acelounge' | 'divvy' | 'gatecar' | 'wave' | 'fuse'
  image: string
  imageAlt: string
}
export const research: IllustratedProject[] = [
  {
    slug: 'wave',
    revised: '2026-12-29',
    title: 'Wave',
    subject: 'Deepfake news detector',
    field: 'News verification',
    category: 'Research',
    role: 'Product owner · Feb – Jun 2025',
    image: '/assets/wave/cover.webp',
    imageAlt:
      'Wave compares a recorded news claim with a correction moving the museum opening from Friday to Sunday.',
    links: [
      ['Flutter app', 'https://github.com/WaveNewsAnalysis/MobileApplication'],
      ['Backend', 'https://github.com/WaveNewsAnalysis/Backend'],
    ],
    summary:
      'I built Wave, a deepfake news detector that uses Wav2Vec2 to check speech and XLM-RoBERTa to assess news claims against earlier reports.',
    tools: ['PyTorch', 'Wav2Vec2', 'XLM-RoBERTa', 'Whisper', 'Flutter', 'FastAPI', 'PostgreSQL'],
    story: [
      [
        'Text and speech',
        'For my final-year project, I fine-tuned XLM-RoBERTa on news articles and built a synthetic speech detector using Wav2Vec2 and speech recordings.',
      ],
      [
        'Two different questions',
        'A real recording can contain a false claim. Wave checks the voice separately, then uses Whisper to transcribe speech. The text pipeline compares the claim with earlier reports to assess credibility.',
      ],
      [
        'Mobile delivery',
        'I owned the scope and delivery of the product. A Flutter app brought both models together with offline caching and push notifications, backed by FastAPI, Node.js and PostgreSQL.',
      ],
    ],
  },
  {
    slug: 'fuse',
    revised: '2026-12-29',
    title: 'FUSE',
    subject: 'Mobile wallet and fraud detection',
    field: 'Fraud detection',
    category: 'Research',
    role: 'Product owner · Jan – Jul 2024',
    image: '/assets/fuse/cover.webp',
    imageAlt: 'Two contactless debit cards for the FUSE mobile wallet.',
    links: [['Source code', 'https://github.com/CodeWithStavio/Fuse']],
    summary:
      'I led the FUSE mobile wallet project and trained an XGBoost fraud detection model on 2.7 million transactions.',
    tools: ['XGBoost', 'Python', 'React Native', 'Node.js', 'PostgreSQL', 'Next.js'],
    story: [
      [
        '2.7 million transactions',
        'I developed an XGBoost fraud detection model using a dataset of 2.7 million transactions.',
      ],
      [
        'The cost of a flag',
        'In the project evaluation, XGBoost detected 64% of fraudulent transactions. Of the transactions it flagged, 62% were fraudulent. Both results matter when deciding which payments to hold for review.',
      ],
      [
        'Paying and tracking',
        'I led the product direction and delivery of a React Native wallet with NFC and QR payments, peer transfers and personalized spending guidance.',
      ],
    ],
  },
]
const archive: IllustratedProject[] = [
  {
    slug: 'gatecar',
    revised: '2026-12-29',
    image: '/assets/gatecar/cover.webp',
    imageAlt: 'GateCar rental key with a blue tag for vehicle 07.',
    title: 'GateCar',
    subject: 'Fleet reservations in ERPNext',
    field: 'Fleet operations',
    role: 'ERP developer',
    category: 'Commercial',
    summary:
      'I built GateCar’s fleet reservation workflows in ERPNext and Frappe, connecting rental bookings with vehicle availability and IoT tracking.',
    tools: ['ERPNext', 'Frappe', 'IoT'],
    story: [
      [
        'Fleet status',
        'I built the ERP workflows that tie reservations to vehicle status. I also collaborated on the in-car IoT integration for remote vehicle tracking and control.',
      ],
      [
        'Checking a rental window',
        'A car can be on the lot now and still be unavailable for an afternoon rental. In the demo, move the return time past the next pickup to see the conflict, then shorten the rental or switch vehicles.',
      ],
    ],
  },
  {
    slug: 'acelounge',
    revised: '2026-12-29',
    title: 'AceLounge',
    subject: 'Restaurant ordering app',
    field: 'Hospitality',
    role: 'Freelance mobile developer',
    category: 'Commercial',
    image: '/assets/acelounge/cover.webp',
    imageAlt: 'Coffee and an itemized AceLounge receipt.',
    links: [['Source code', 'https://github.com/CodeWithStavio/AceLounge']],
    summary:
      'I built AceLounge, a React Native restaurant ordering app that uses WebSockets to keep table orders and the kitchen queue in sync.',
    tools: ['React Native', 'WebSockets'],
    story: [
      [
        'From the floor to the kitchen',
        'Staff attach each order to a table and adjust quantities before the kitchen processes it. Once the guest pays, the team can pull up the receipt for that table.',
      ],
      [
        'Orders in real time',
        'I built the mobile order-management app with WebSocket updates so staff could follow an order without repeatedly refreshing the queue. The project improved table turnover by 15% and reduced wait times by 22%.',
      ],
    ],
  },
  {
    slug: 'divvy',
    revised: '2026-12-29',
    title: 'Divvy',
    subject: 'Shared expenses app',
    field: 'Shared expenses',
    role: 'Solo developer',
    category: 'Independent',
    image: '/assets/divvy/cover.webp',
    imageAlt: 'Divvy receipt for a $156 weekend trip with lodging, dinner and a taxi.',
    links: [['Source code', 'https://github.com/CodeWithStavio/Divvy']],
    summary:
      'I built Divvy with React Native, Expo and Firebase to split group expenses, track repayments and calculate balances when several friends pay one bill.',
    tools: ['React Native', 'Firebase', 'Expo'],
    story: [
      [
        'Who owes what',
        'I built a shared view of expenses and repayments. Several people can pay toward one bill. Divvy checks that their contributions cover the total, splits it equally and updates each balance as friends settle up.',
      ],
      [
        'Splitting a bill between three friends',
        'In the demo, Omar pays $32 for dinner and Lea pays $16. Each friend’s share is $16, so Maya owes Omar $16 for that meal. Divvy combines this with the hotel and taxi bills before suggesting who should pay whom.',
      ],
    ],
  },
]
export const illustrated = [...archive, ...research]
export const projects: (FeaturedProject | IllustratedProject)[] = [...featured, ...illustrated]

export const experience = [
  {
    dates: 'Sep 2026 – Present',
    name: 'Two Connect',
    role: 'Full-stack developer',
    description:
      'I build tools that help operators trace orders across Zid, Omniful and NetSuite, inspect warehouse events and investigate failed syncs before retrying.',
    tools: ['API integration', 'CSV exports', 'GitHub'],
    projects: ['two-connect'],
  },
  {
    dates: 'Jun 2026 – 15 Jan 2027',
    name: 'EE-Institution',
    role: 'Full-stack developer',
    description:
      'I built React dashboards and NestJS services for class schedules, attendance and payments. I also maintained the deployment pipeline on self-hosted runners.',
    tools: ['React', 'NestJS', 'CI/CD'],
    projects: ['ee-institution'],
  },
  {
    dates: 'Jan 2026 – 1 Jan 2027',
    name: 'Brand in Mark Agency',
    role: 'Tech Lead',
    description:
      'I led five developers across Rings and Head2Toes. I set engineering standards, introduced Jest and Playwright checks, and oversaw infrastructure and store submissions.',
    tools: ['React Native', 'Expo', 'Jest', 'CI/CD'],
    projects: ['rings', 'head2toes'],
  },
  {
    dates: 'Jun – Dec 2025',
    name: 'Brand in Mark Agency',
    role: 'React Native developer',
    description:
      'I designed and shipped Offerly and two other client apps. I also integrated Laravel APIs with React Native.',
    tools: ['React Native', 'Laravel', 'iOS', 'Android'],
    projects: ['offerly'],
  },
  {
    dates: 'Feb 2023 – Jun 2025',
    name: 'Freelance',
    role: 'Mobile & web developer',
    description:
      'I built mobile and web applications for clients, including live hospitality order management with AceLounge.',
    tools: ['React Native', 'WebSockets'],
    projects: ['acelounge'],
  },
]
export const expertise = [
  {
    slug: 'full-stack',
    revised: '2026-12-29',
    name: 'Full-stack engineering',
    title: 'Full-stack developer with React and NestJS',
    text: 'I build dashboards and APIs for retail, education and fleet operations. My work spans React, NestJS and automated deployments on self-hosted runners.',
    note: {
      project: 'two-connect',
      title: 'When is it safe to retry an invoice sync?',
      intro:
        'In Two Connect, I bring the order history from Zid, Omniful and NetSuite into one view. Consider a shipment that left the warehouse but has no invoice in the dashboard. The last response from NetSuite changes what I’d do next.',
      steps: [
        ['Missing SKU', 'Match the rejected line to the item in the store order. Fix the product mapping before retrying the invoice. Sending the same SKU again will fail for the same reason.'],
        ['Timeout', 'A timeout leaves the outcome unknown. Look up the invoice by its external reference in NetSuite before sending a second request.'],
        ['Invoice already exists', 'Compare its lines and totals with the order. If they match, reconcile the local status and keep the original invoice number.'],
      ],
      takeaway:
        'I want the operator to see the last confirmed step, the rejected item and the destination reference together. That’s enough to distinguish a data correction from a duplicate billing risk.',
    },
    examples: [
      {
        slug: 'two-connect',
        detail:
          'A retailer needs to know where a sync failed before retrying an order. I put events from Zid, Omniful and NetSuite in one view so operators can trace a missing item back to the invoice.',
      },
      {
        slug: 'ee-institution',
        detail:
          'Teachers record attendance and administrators track payments. I built React dashboards and NestJS services around the same student record, with a different view for each role.',
      },
      {
        slug: 'gatecar',
        detail:
          'I used ERPNext and Frappe to connect bookings to fleet status. A rental agent can check a car’s availability for the whole trip before confirming a reservation.',
      },
    ],
  },
  {
    slug: 'cross-platform',
    revised: '2026-12-29',
    name: 'Mobile development',
    title: 'React Native and Expo developer',
    text: 'I build React Native apps for iOS and Android with Expo. I’ve led a team of five developers and managed releases on the App Store and Google Play.',
    note: {
      project: 'head2toes',
      title: 'Testing the Back button in a React Native store',
      intro:
        'In Head2Toes, sign-in and onboarding share a stack. The store has five tabs, with another stack inside Profile. I use three short journeys to check which screen should own the navigation history.',
      steps: [
        ['Sign in, then go back', 'After sign-in, press Android Back from the first store screen. If the password form returns, the signed-out stack is still reachable. I’d check the authentication boundary first.'],
        ['Open an address', 'From Profile, open a saved address and go back. The previous Profile screen should return in the same tab. If Home appears, a parent navigator handled the action.'],
        ['Switch tabs mid-edit', 'Start editing an address, visit the store and return to Profile. Check whether the edit survived. Repeat with the iOS back gesture to distinguish switching tabs from leaving the editor.'],
      ],
      takeaway:
        'The test I care about is where the shopper lands and what they have to type again. A screenshot of the destination alone misses both failures.',
    },
    examples: [
      {
        slug: 'rings',
        detail:
          'In Riyadh, members book gym classes with credits and check in with NFC. I led the team connecting the mobile booking flow to the staff calendar and attendance reports.',
      },
      {
        slug: 'head2toes',
        detail:
          'I integrated Telr payments and Apple and Google sign-in in the Expo app. I also coordinated the store submissions for both platforms.',
      },
      {
        slug: 'offerly',
        detail:
          'A map pin is useful only if the shopper can claim the offer. I built a React Native map that filters nearby discounts by the cards in the shopper’s wallet.',
      },
    ],
  },
  {
    slug: 'ai-machine-learning',
    revised: '2026-12-29',
    name: 'Applied AI',
    title: 'Applied AI and machine learning projects',
    text: 'At Arab International University, I built a deepfake news detector and trained a payment fraud model. Both projects put the results in a mobile app.',
    note: {
      project: 'fuse',
      title: 'What 62% precision means for a fraud review team',
      intro:
        'For FUSE, I trained an XGBoost model on 2.7 million transactions. Its evaluation gave 62% precision and 64% recall. To see the workload behind those percentages, start with an illustrative batch containing 100 actual fraud cases.',
      steps: [
        ['64 caught', 'Recall uses all fraudulent payments as the denominator. Out of 100, the model would flag 64 and miss 36.'],
        ['About 103 alerts', 'Precision uses the review queue as the denominator. Divide 64 true alerts by 0.62 to estimate how many payments the team would review.'],
        ['About 39 false alarms', 'Subtract the 64 confirmed fraud cases from those 103 alerts. The remaining reviews would involve legitimate customers.'],
      ],
      takeaway:
        'I’ve rounded the figures for this example. Before choosing a threshold, I’d compare the value of missed fraud with the time and customer friction each additional review costs.',
    },
    examples: [
      {
        slug: 'wave',
        detail:
          'A genuine recording can repeat an outdated claim. I used Wav2Vec2 to check the voice, Whisper to transcribe it and XLM-RoBERTa to assess the news in context.',
      },
      {
        slug: 'fuse',
        detail:
          'I trained XGBoost on 2.7 million transactions. I evaluated both the fraud the model missed and the legitimate payments it flagged, with 64% recall and 62% precision.',
      },
    ],
  },
]
