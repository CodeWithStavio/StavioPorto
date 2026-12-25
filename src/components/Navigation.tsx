'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { Arrow, Wordmark } from './Shared'

export default function Navigation() {
  const path = usePathname()
  function toggle() {
    const dark = document.documentElement.classList.toggle('dark')
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light')
    } catch {}
  }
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
    <header className="mast">
      <div className="site-head wrap">
        <Wordmark />
        <nav aria-label="Main">
          {['Home', 'Work', 'About', 'Contact'].map((name) => {
            const href = name === 'Home' ? '/' : '/' + name.toLowerCase()
            const active =
              path === href ||
              path.startsWith(href + '/') ||
              (name === 'Work' && (path === '/lab' || path.startsWith('/films/'))) ||
              (name === 'About' && path.startsWith('/expertise/'))
            return (
              <Link key={href} href={href} aria-current={active ? 'page' : undefined}>
                {name}
              </Link>
            )
          })}
        </nav>
        <div className="top-controls">
          <button
            className="theme"
            onClick={toggle}
            aria-label="Switch light and dark themes"
            title="Toggle light and dark"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.55"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" />
            </svg>
          </button>
          <a className="cv" href="/resume.pdf" target="_blank" rel="noopener">
            Résumé <Arrow />
          </a>
        </div>
      </div>
    </header>
  )
}
