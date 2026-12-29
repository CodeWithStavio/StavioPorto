import PageSchema from '@/components/PageSchema'
import { metadataFor, home } from '@/lib/seo.config'
import Hero from '@/components/Hero'

export const metadata = metadataFor(home)

export default function Home() {
  return (
    <>
      <PageSchema page={home} />
      <Hero />
    </>
  )
}
