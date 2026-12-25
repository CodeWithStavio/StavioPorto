import Link from 'next/link'
import type { Metadata } from 'next'
import '@fontsource-variable/manrope'
import './globals.css'
import './experience.css'
import './pages.css'
import './mockups.css'
import Backdrop from '@/components/spatial/Backdrop'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import Analytics from '@/components/Analytics'
import { url } from '@/lib/seo.config'

const themeBoot =
  "try{if(localStorage.getItem('theme')==='light')document.documentElement.classList.remove('dark')}catch{}"

export const metadata: Metadata = {
  metadataBase: new URL(url),
  applicationName: 'Stavio',
  manifest: '/site.webmanifest',
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION
      ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_VERIFICATION }
      : {},
  },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body id="top">
        <Backdrop>
          <Link className="skip" href="#main">
            Skip to content
          </Link>
          <Navigation />
          <main id="main">{children}</main>
          <Footer />
        </Backdrop>
        <Analytics />
      </body>
    </html>
  )
}
