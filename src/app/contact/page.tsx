import { contactMailbox } from '@/lib/contact-mail'
import { telegramBot } from '@/lib/telegram'
import PageSchema from '@/components/PageSchema'
import { metadataFor, contact } from '@/lib/seo.config'
import Contact from '@/components/Contact'

export const dynamic = 'force-dynamic'
export const metadata = metadataFor(contact)

export default function ContactPage() {
  return (
    <>
      <PageSchema page={contact} />
      <Contact canSend={Boolean(contactMailbox())} telegram={Boolean(telegramBot())} />
    </>
  )
}
