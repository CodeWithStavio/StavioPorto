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
