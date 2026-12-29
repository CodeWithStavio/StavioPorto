export const inlays: Record<string, number> = {
  rings: 0xff3517,
  'two-connect': 0x387eff,
  head2toes: 0xff7191,
  'ee-institution': 0x24b7da,
  offerly: 0xa579ff,
  gatecar: 0x7d9fff,
  acelounge: 0xff862e,
  divvy: 0xffbe24,
  wave: 0x526aff,
  fuse: 0x32e6b2,
}

export function projectColor(slug: string) {
  return '#' + (inlays[slug] ?? inlays.rings).toString(16).padStart(6, '0')
}

// Selected work keeps its color in the artwork and lighting.
const archiveAccents: Record<string, string> = {
  gatecar: '#ff9057',
  acelounge: '#8de4ff',
  divvy: '#a5c6ff',
  wave: '#ffbd59',
  fuse: '#ff995d',
}

export function projectPalette(slug: string) {
  const accent = archiveAccents[slug] ?? 'var(--fg)'
  return {
    '--project-color': projectColor(slug),
    '--action-color': accent,
    '--action-text': 'var(--bg)',
    '--action-link': accent,
  }
}
