import { PageAnchor } from '@/components/RingsEdition'
import type { Metadata } from 'next'
import '@fontsource-variable/manrope'
import './globals.css'
import './experience.css'
import './pages.css'
import './mockups.css'
import '@fontsource-variable/dm-sans'
import './edition.css'
import './products.css'
import './showcase.css'
import Backdrop from '@/components/spatial/Backdrop'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import Analytics from '@/components/Analytics'
import { url } from '@/lib/seo.config'

export const viewport = { colorScheme: 'dark', themeColor: '#070708' }

export const metadata: Metadata = {
  metadataBase: new URL(url),
  applicationName: 'Stavio',
  manifest: '/site.webmanifest',
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_VERIFICATION
      ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_VERIFICATION }
      : {},
  },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body id="top">
        <Backdrop>
          <PageAnchor className="skip" target="main">
            Skip to content
          </PageAnchor>
          <Navigation />
          <main id="main">{children}</main>
          <Footer />
        </Backdrop>
        <Analytics />
      </body>
    </html>
  )
}
