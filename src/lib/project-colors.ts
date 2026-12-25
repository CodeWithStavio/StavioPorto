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
