'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useLayoutEffect, useRef, type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react'
import { usePathname } from 'next/navigation'
import { profile } from '@/constants'
import { LogoMark } from './Shared'
import './navigation.css'

const links = [
  { name: 'Home', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Work', href: '/work' },
  { name: 'Contact', href: '/contact' },
]

function returnToHero(event: ReactMouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
  event.preventDefault()
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
  window.scrollTo({
    top: 0,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}

function Portrait() {
  return <Image className="nav-portrait" src={profile.portrait} alt="" width={50} height={50} />
}

export default function Navigation() {
  const path = usePathname() ?? ''
  const section = path === '/lab' ? '/work' : path.startsWith('/expertise/') ? '/about' : path
  const current = links.findIndex(({ href }) => section === href || section.startsWith(href + '/'))
  const mast = useRef<HTMLElement>(null)
  useEffect(() => {
    if (path !== '/') return
    const header = mast.current!
    const name = document.querySelector('.introduction h1')
    if (!name) return
    const observer = new IntersectionObserver(([entry]) => {
      header.toggleAttribute('data-pinned', !entry.isIntersecting && entry.boundingClientRect.top < 0)
    }, { rootMargin: '-56px 0px 0px' })
    observer.observe(name)
    return () => {
      observer.disconnect()
      header.removeAttribute('data-pinned')
    }
  }, [path])
  useEffect(() => {
    const header = mast.current!
    function updateGlass() {
      header.toggleAttribute('data-scrolled', window.scrollY > 24)
    }
    updateGlass()
    window.addEventListener('scroll', updateGlass, { passive: true })
    return () => window.removeEventListener('scroll', updateGlass)
  }, [])

  // A new page starts at its title. Leave browser history restoration alone.
  const destination = useRef('')
  useEffect(() => {
    function remember(event: MouseEvent) {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0 ||
        !(event.target instanceof Element)
      )
        return
      const link = event.target.closest('a')
      if (
        link &&
        !link.target &&
        !link.download &&
        !link.hash &&
        link.origin === location.origin &&
        link.pathname !== location.pathname
      )
        destination.current = link.pathname
    }
    const clear = () => {
      destination.current = ''
    }
    document.addEventListener('click', remember, true)
    window.addEventListener('popstate', clear)
    return () => {
      document.removeEventListener('click', remember, true)
      window.removeEventListener('popstate', clear)
    }
  }, [])
  useLayoutEffect(() => {
    if (destination.current === path) {
      destination.current = ''
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [path])
  return (
    <header className="mast" ref={mast}>
      <div className="site-head wrap">
        <Link
          className="wordmark"
          href="/"
          aria-label="Stavio home"
          onClick={path === '/' ? returnToHero : undefined}
        >
          <LogoMark />
          <span className="brand-name">Stavio</span>
          {path === '/' && (
            <span className="home-signature" aria-hidden="true">
              <Portrait />
            </span>
          )}
        </Link>
        <nav
          aria-label="Main"
          style={{ '--link-count': links.length, '--current': current } as CSSProperties}
        >
          {links.map(({ name, href }, index) => (
            <Link
              key={href}
              href={href}
              aria-current={index === current ? 'page' : undefined}
              onClick={href === '/' && path === '/' ? returnToHero : undefined}
            >
              <span className={href === '/' ? 'home-label' : undefined}>{name}</span>
            </Link>
          ))}
        </nav>
        <a
          className="cv"
          href="/resume.pdf"
          download
          aria-label={profile.name + ' — Download résumé (CV, PDF)'}
          title="Download résumé (PDF)"
        >
          {path === '/' && <Portrait />}
          <span className="cv-name">
            {profile.name}
            <span className="cv-caption">Download résumé</span>
          </span>
          <span className="cv-short">CV</span>
          <svg
            className="cv-download"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3v12m-5-5 5 5 5-5" />
            <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
          </svg>
        </a>
      </div>
    </header>
  )
}
