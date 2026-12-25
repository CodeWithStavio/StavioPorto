import PageSchema from '@/components/PageSchema'
import { metadataFor, contact } from '@/lib/seo.config'
import Contact from '@/components/Contact'

export const metadata = metadataFor(contact)

export default function ContactPage() {
  return (
    <>
      <PageSchema page={contact} />
      <Contact />
    </>
  )
}
