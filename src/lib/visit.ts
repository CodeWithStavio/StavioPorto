// Fixed names only. Do not collect URLs with query strings, text or form values.
export const sections: Record<string, string> = {
  '.introduction': 'Introduction',
  '#selected': 'Selected work',
  '.profile-intro': 'Profile',
  '.timeline': 'Experience',
  '.project-list': 'Expertise',
  '.technologies': 'Technologies',
  '.cv-chapters > section:last-child': 'Education',
  '.archive-bar': 'Project archive',
  '.showcase': 'Overview',
  '#interface': 'Demo',
  '#product-screens': 'Screens',
  '#notes': 'Engineering notes',
  '.next': 'Next project',
  '.correspondence': 'Contact details',
  '.contact-grid form': 'Message form',
  '#footer': 'Footer',
}

export type VisitPage = { path: string; sections: string[]; scroll: number }
export const visitLifetime = 12 * 60 * 60_000

export type PostHogProject = { key: string; region: 'us' | 'eu'; id?: string }
export const visitSources = ['Direct / unknown', 'LinkedIn', 'GitHub', 'Google', 'Bing', 'Instagram', 'WhatsApp', 'Application', 'Referral'] as const
export const actions = {
  demo_used: 'Demo used',
  cv_requested: 'CV requested',
  whatsapp_clicked: 'WhatsApp opened',
  email_clicked: 'Email link clicked',
  linkedin_clicked: 'LinkedIn opened',
  github_clicked: 'GitHub opened',
  contact_sent: 'Message sent',
} as const
export type VisitAction = keyof typeof actions
export const jobTag = /^job-[1-9]\d{0,4}$/
export const visitIdle = 30 * 60_000
export type VisitUpdate = VisitPage & {
  seconds: number
  actions: VisitAction[]
  source: typeof visitSources[number]
  campaign?: string
  visitor?: string
  replay?: string
}
