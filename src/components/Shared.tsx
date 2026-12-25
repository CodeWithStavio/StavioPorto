import Link from 'next/link'
import type { Project } from '@/constants'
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
export function Wordmark() {
  return (
    <Link className="wordmark" href="/" aria-label="Stavio home">
      Stavio
      <i aria-hidden="true" />
    </Link>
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
export function List({ items }: { items: Project[] }) {
  return (
    <div className="project-list">
      {items.map((p) => (
        <Link className="list-item" key={p.slug} href={'/work/' + p.slug}>
          <span>{p.title}</span>
          <span>{p.field}</span>
          <Arrow />
        </Link>
      ))}
    </div>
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
