import type { Metadata } from 'next'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/newsreader'
import '@fontsource-variable/fraunces'
import '@fontsource/anton/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './studio.css'
import Studio from './Studio'

export const metadata: Metadata = {
  title: 'Portfolio themes — Stavio',
  robots: { index: false, follow: false },
}

export default function ThemePage() {
  return <Studio />
}
