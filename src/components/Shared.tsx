import { FaWhatsapp } from 'react-icons/fa6'
import { profile } from '@/constants'

export function WhatsAppLink() {
  return (
    <a
      className="whatsapp-link"
      href={'https://wa.me/' + profile.whatsapp.slice(1)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={'WhatsApp ' + profile.whatsapp}
    >
      <FaWhatsapp aria-hidden="true" />
      <bdi dir="ltr">{profile.whatsapp.replace(/(\+971)(\d{2})(\d{3})(\d{4})/, '$1 $2 $3 $4')}</bdi>
    </a>
  )
}
export function Arrow({ dir = 'up' }: { dir?: 'up' | 'down' | 'left' | 'right' | 'top' }) {
  return (
    <svg
      aria-hidden="true"
      className={'arrow ' + dir}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
    >
      <path d={dir === 'up' ? 'M5 19 19 5M5 5h14v14' : 'M3 12h17M12 4l8 8-8 8'} />
    </svg>
  )
}
export function LogoMark() {
  return (
    <svg width="35" height="32" viewBox="0 0 35 32" fill="currentColor" aria-hidden="true">
      <path d="M9 1h26l-5 8H4L9 1Z" />
      <path d="M6 12h26l-5 8H1l5-8Z" />
      <path d="M5 23h21l-5 8H0l5-8Z" />
    </svg>
  )
}
export function Kicker({ children }: { children: React.ReactNode }) {
  return <span className="micro kicker">{children}</span>
}
export function Label({ code, children }: { code: string; children: React.ReactNode }) {
  return (
    <span className="label">
      <span aria-hidden="true">{code}</span>
      {children}
    </span>
  )
}
export function PageIntro({
  label,
  title,
  children,
}: {
  label: string
  title: string
  children?: React.ReactNode
}) {
  return (
    <header className="intro">
      <Kicker>{label}</Kicker>
      <h1>
        {title}
        <i className="period" />
      </h1>
      {children && <p>{children}</p>}
    </header>
  )
}
