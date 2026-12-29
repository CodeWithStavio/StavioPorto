import type { Edition } from '@/constants'

// Keep the first public screenshot in sync with the gallery's lead image.
export function galleryOrder(edition: Edition) {
  if (edition.folder !== 'offerly') return edition
  const lead = edition.shots.find(([file]) => file === 'nearby')
  if (!lead) return edition
  return { ...edition, shots: [lead, ...edition.shots.filter((shot) => shot !== lead)] }
}

// Store listing posters already include the product mockup.
export function screenBase(
  edition: Edition,
  size: 'preview' | 'thumbnail' | 'original' = 'preview',
) {
  const framed = edition.portrait && !edition.storeListing
  const folder =
    size === 'thumbnail'
      ? framed
        ? 'iphone-thumbnails'
        : 'thumbnails'
      : framed && size === 'preview'
        ? 'iphone'
        : 'screens'
  return '/assets/' + edition.folder + '/' + folder + '/'
}
