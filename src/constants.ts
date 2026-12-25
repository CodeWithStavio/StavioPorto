export const profile = {
  name: 'Mustafa Alhassny',
  title: 'Tech Lead & Full-Stack Engineer',
  email: 'contact@stavio.dev',
  bio: 'I lead a team of five developers at Brand in Mark Agency, building mobile and web products from system design to release.',
  opportunities:
    'I’m open to full-stack engineering roles, AI/ML internships and freelance projects.',
}
export const socials = [
  ['LinkedIn', 'https://www.linkedin.com/in/mustafaalhassny'],
  ['GitHub', 'https://github.com/CodeWithStavio'],
  ['Instagram', 'https://www.instagram.com/mustafa_alhasan_'],
]

export type Edition = {
  folder: string
  name: string
  description: string
  contribution: string
  scenes?: [string, string, string]
  portrait?: boolean
  sample?: boolean
  shots: [string, string][]
}
export type Project = {
  slug: string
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
  links?: [string, string][]
}
export type FeaturedProject = Project & {
  slug: 'rings' | 'two-connect' | 'head2toes' | 'ee-institution' | 'offerly'
  editions: Edition[]
}
export const featured: FeaturedProject[] = [
  {
    slug: 'rings',
    title: 'Rings',
    subject: 'Fitness app and gym CRM',
    field: 'Fitness',
    role: 'Tech Lead',
    category: 'Commercial',
    summary:
      'Rings connects gym discovery and class booking in Riyadh with NFC check-in, scheduling and financial reports for gym teams.',
    tools: ['React Native', 'Expo', 'APIs', 'NFC', 'CI/CD'],
    story: [
      [
        'From map to mat',
        'Members can find a gym on the Riyadh map and choose a class. Before booking, they can see the time, remaining places and cost in credits. The membership screen shows their balance and renewal date.',
      ],
      [
        'The gym calendar',
        'Staff use the gym calendar to check capacity and assign space. The CRM also brings together membership renewals, staff permissions and branch reports that show when demand peaks.',
      ],
      [
        'My role',
        'At Brand in Mark, I lead the developers working on Rings and Head2Toes. For Rings, I manage interface design, backend development, server operations and App Store submissions.',
      ],
    ],
    links: [['App Store', 'https://apps.apple.com/sa/app/rings/id6754217429']],
    editions: [
      {
        folder: 'rings',
        portrait: true,
        contribution:
          'I lead the team building Rings, from booking a class in React Native to checking in with NFC.',
        name: 'Member app',
        scenes: ['gyms', 'book', 'membership'],
        description:
          'Find gyms across Riyadh, choose a class and book a spot with membership credits.',
        shots: [
          ['gyms', 'Gym discovery'],
          ['book', 'Class booking'],
          ['membership', 'Membership credits'],
          ['setup', 'Fitness profile'],
        ],
      },
      {
        folder: 'rings-crm',
        contribution:
          'I work on the gym side of Rings too, from class scheduling to branch reports and profit tracking.',
        name: 'Gym CRM',
        description: 'Gym teams schedule classes, track renewals and review profit and loss.',
        scenes: ['mix', 'peaks', 'pnl'],
        sample: true,
        shots: [
          ['sessions', 'Session calendar'],
          ['mix', 'Revenue mix'],
          ['pnl', 'Weekly profit and loss'],
          ['classes', 'Classes & services'],
          ['peaks', 'Peak hours'],
          ['branches', 'Branch performance'],
          ['trainers', 'Trainer activity'],
          ['expiring', 'Expiring memberships'],
          ['comparison', 'Period comparison'],
          ['sources', 'Monthly profit and VAT'],
          ['roles', 'Roles and permissions'],
        ],
      },
    ],
  },
  {
    slug: 'two-connect',
    title: 'Two Connect',
    subject: 'Order integration dashboard',
    field: 'Commerce',
    role: 'Full-stack developer',
    category: 'Commercial',
    summary:
      'Two Connect helps teams working in Arabic and English trace orders across Zid, Omniful and NetSuite and investigate failed syncs.',
    tools: ['API integration', 'Arabic & English', 'RTL', 'CSV exports', 'GitHub'],
    story: [
      [
        'Follow one order',
        'Zid, Omniful and NetSuite each hold part of an order’s history. I built views that let operators filter orders, follow warehouse events and inspect an integration error before deciding whether to retry.',
      ],
      [
        'Different decisions, different views',
        'An operator needs to identify the missing SKU. A manager needs to see whether failures recur across stores. I built separate views for operators, managers and administrators, with Arabic as the default and English available throughout.',
      ],
      [
        'Delivery',
        'I worked with backend developers to define the API requirements, integrated authentication and store access, tested workflows and coordinated frontend releases and staging deployments with DevOps.',
      ],
    ],
    editions: [
      {
        folder: 'two-connect',
        scenes: ['reporting', 'diagnostics', 'orders'],
        contribution:
          'I built an Arabic-first dashboard that traces an order across Zid, Omniful and NetSuite.',
        name: 'Web',
        description:
          'Operations teams can trace an order from Zid to NetSuite and see why a sync failed.',
        sample: true,
        shots: [
          ['orders', 'Order journeys'],
          ['stores', 'Connected stores'],
          ['diagnostics', 'Order investigation'],
          ['reporting', 'Management reports'],
        ],
      },
    ],
  },
  {
    slug: 'head2toes',
    title: 'Head2Toes',
    subject: 'React Native beauty store',
    field: 'Beauty',
    role: 'Tech Lead',
    category: 'Commercial',
    summary:
      'Head2Toes is a multilingual beauty app for iOS and Android with product discovery, a shopping bag and Telr checkout.',
    tools: ['React Native', 'Expo', 'Telr', 'Apple sign-in', 'Google sign-in'],
    story: [
      [
        'A familiar checkout',
        'Shoppers browse makeup and skincare, review their bag and apply discounts before paying. I led delivery of the Expo app, including Telr payments, Apple and Google sign-in and multilingual support.',
      ],
      [
        'Two store releases',
        'I coordinated development and submission for the App Store and Google Play releases.',
      ],
    ],
    editions: [
      {
        folder: 'head2toes',
        portrait: true,
        contribution:
          'I led the mobile build, integrated Telr checkout and coordinated both app store releases.',
        name: 'Mobile',
        description:
          'Browse skincare and makeup, compare products and apply a discount at checkout.',
        shots: [
          ['beauty', 'Discounts'],
          ['storefront', 'Storefront'],
          ['selection', 'Shopping bag'],
        ],
      },
    ],
  },
  {
    slug: 'ee-institution',
    title: 'EE-Institution',
    subject: 'Student CRM',
    field: 'Education',
    role: 'Full-stack developer',
    category: 'Commercial',
    summary:
      'EE-Institution connects class schedules, attendance and payments in a student CRM built with React and NestJS.',
    tools: ['NestJS', 'React', 'CI/CD', 'Self-hosted runners'],
    story: [
      [
        'One student, several teams',
        'A student’s progress affects the timetable, attendance register and payment history. I build and maintain the React dashboards and NestJS backend that support those workflows.',
      ],
      [
        'Roles and releases',
        'Each team sees the information it needs for its part of the process. I also maintain the delivery pipeline on self-hosted runners.',
      ],
    ],
    editions: [
      {
        folder: 'ee-institution',
        scenes: ['week', 'queue', 'progress'],
        contribution:
          'I maintain the React dashboards, NestJS services and deployment pipeline for this student CRM.',
        name: 'Desktop',
        description:
          'Staff can schedule classes, handle requests and track each student’s progress in one place.',
        sample: true,
        shots: [
          ['queue', 'Staff requests'],
          ['week', 'Class schedule'],
          ['progress', 'Course progress'],
        ],
      },
    ],
  },
  {
    slug: 'offerly',
    title: 'Offerly',
    subject: 'Card offers near you',
    field: 'Rewards',
    role: 'React Native developer',
    category: 'Commercial',
    summary:
      'Offerly matches nearby discounts to a shopper’s bank cards and shows participating locations on a React Native map.',
    tools: ['React Native', 'iOS', 'Android'],
    story: [
      [
        'Start with the card',
        'Shoppers choose a bank card to see eligible offers and participating locations nearby.',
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
}
export const research: IllustratedProject[] = [
  {
    slug: 'wave',
    title: 'Wave',
    subject: 'Synthetic speech and news detection',
    field: 'Language & audio',
    category: 'Research',
    role: 'Product owner · Feb – Jun 2025',
    image: '/assets/wave/cover.webp',
    links: [
      ['Flutter app', 'https://github.com/WaveNewsAnalysis/MobileApplication'],
      ['Backend', 'https://github.com/WaveNewsAnalysis/Backend'],
    ],
    summary:
      'Wave uses Wav2Vec2 and XLM-RoBERTa to detect synthetic speech and classify misleading news in a bilingual Flutter app.',
    tools: ['PyTorch', 'Wav2Vec2', 'XLM-RoBERTa', 'Whisper', 'Flutter', 'FastAPI', 'PostgreSQL'],
    story: [
      [
        'Text and speech',
        'For my final-year project, I fine-tuned XLM-RoBERTa on Arabic and English news and built a synthetic speech detector using Wav2Vec2 and multilingual datasets.',
      ],
      [
        'Two different questions',
        'A real recording can contain a false claim. Wave checks the voice separately, then uses Whisper to transcribe speech. The text pipeline compares the claim with earlier reports to assess credibility.',
      ],
      [
        'A bilingual client',
        'I owned the scope and delivery of the product. A Flutter app brought both models together with offline caching and push notifications, backed by FastAPI, Node.js and PostgreSQL.',
      ],
    ],
  },
  {
    slug: 'fuse',
    title: 'FUSE',
    subject: 'Mobile wallet and fraud detection',
    field: 'Fraud detection',
    category: 'Research',
    role: 'Product owner · Jan – Jul 2024',
    image: '/assets/fuse/cover.webp',
    links: [['Source code', 'https://github.com/CodeWithStavio/Fuse']],
    summary:
      'FUSE combines NFC and QR payments, peer transfers and an XGBoost fraud detection model in a React Native wallet.',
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
    image: '/assets/gatecar/cover.webp',
    title: 'GateCar',
    subject: 'Fleet reservation ERP',
    field: 'Fleet operations',
    role: 'ERP developer',
    category: 'Commercial',
    summary:
      'GateCar connects car reservations, vehicle status and in-car IoT tracking for rental teams using ERPNext and Frappe.',
    tools: ['ERPNext', 'Frappe', 'IoT'],
    story: [
      [
        'Fleet status',
        'I built the ERP workflows that tie reservations to vehicle status. I also collaborated on the in-car IoT integration for remote vehicle tracking and control.',
      ],
    ],
  },
  {
    slug: 'acelounge',
    title: 'AceLounge',
    subject: 'Live order management',
    field: 'Hospitality',
    role: 'Freelance mobile developer',
    category: 'Commercial',
    image: '/assets/acelounge/cover.webp',
    links: [['Source code', 'https://github.com/CodeWithStavio/AceLounge']],
    summary:
      'AceLounge uses React Native and WebSockets to keep hospitality staff up to date as orders change during service.',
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
    title: 'Divvy',
    subject: 'Shared expenses app',
    field: 'Shared expenses',
    role: 'Solo developer',
    category: 'Independent',
    image: '/assets/divvy/cover.webp',
    links: [['Source code', 'https://github.com/CodeWithStavio/Divvy']],
    summary:
      'Divvy uses React Native and Firebase to help friends split bills and see shared expenses, repayments and balances in real time.',
    tools: ['React Native', 'Firebase', 'Expo'],
    story: [
      [
        'Who owes what',
        'I built a shared view of expenses and repayments. Several people can pay toward one bill. Divvy checks that their contributions cover the total, splits it equally and updates each balance as friends settle up.',
      ],
    ],
  },
]
export const illustrated = [...archive, ...research]
export const projects: (FeaturedProject | IllustratedProject)[] = [...featured, ...illustrated]

// Illustrated projects have one film based on the demo, without a screenshot gallery.
export function filmEditions(project: Project) {
  return project.editions ?? [
    { folder: project.slug, name: project.subject, contribution: project.summary, sample: true },
  ]
}

export const experience = [
  [
    'Sep 2026 – Present',
    'Two Connect',
    'Full-stack developer',
    'I built Arabic-first views that let operators trace orders across Zid, Omniful and NetSuite, inspect warehouse events and investigate failed syncs before retrying.',
  ],
  [
    'Jun 2026 – Present',
    'EE-Institution',
    'Full-stack developer',
    'I build and maintain the React dashboards and NestJS services for class schedules, attendance and payments. I also maintain the deployment pipeline on self-hosted runners.',
  ],
  [
    'Jan 2026 – Present',
    'Brand in Mark Agency',
    'Tech Lead',
    'I lead five developers across Rings and Head2Toes. I set engineering standards, introduced Jest and Playwright checks, and oversee infrastructure and store submissions.',
  ],
  [
    'Jun – Dec 2025',
    'Brand in Mark Agency',
    'React Native developer',
    'I designed and shipped Offerly and two other client apps. I also integrated Laravel APIs with React Native.',
  ],
  [
    'Feb 2023 – Jun 2025',
    'Freelance',
    'Mobile & web developer',
    'I built mobile and web applications for clients, including live hospitality order management with AceLounge.',
  ],
]
export const expertise = [
  {
    slug: 'full-stack',
    name: 'Full-stack engineering',
    text: 'I build interfaces, integrate APIs and maintain deployment pipelines. My work includes role-based dashboards, order diagnostics and continuous delivery on self-hosted runners.',
    work: ['ee-institution', 'two-connect', 'gatecar'],
  },
  {
    slug: 'cross-platform',
    name: 'Mobile development',
    text: 'I build and release React Native apps for iOS and Android. My native integrations include NFC check-in, Apple and Google sign-in, and Telr payments.',
    work: ['rings', 'head2toes', 'offerly'],
  },
  {
    slug: 'ai-machine-learning',
    name: 'Applied AI',
    text: 'I fine-tune multilingual text models, build classifiers for synthetic speech and transaction fraud, and integrate model outputs into mobile workflows.',
    work: ['wave', 'fuse'],
  },
]
