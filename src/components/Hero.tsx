'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { featured, projects, profile } from '@/constants'
import ProjectShowcase, { useShowcase } from './ProjectShowcase'
import { Arrow } from './Shared'

function usePhoneGlass() {
  const glass = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = glass.current!
    const phone = matchMedia('(max-width: 700px), (max-height: 510px) and (hover: none)')
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    let distance = 1
    let nativeExit = false
    let last = NaN
    function paint() {
      // Scroll timelines stop at zero. Keep the elastic pull-down in Safari
      // and use the same displacement as a fallback on older browsers.
      const progress = Math.max(-0.25, Math.min(nativeExit ? 0 : 1, window.scrollY / distance))
      if (progress === last) return
      last = progress
      node.style.setProperty('--glass-travel', String(progress))
    }
    function measure() {
      distance = Math.max(1, node.clientHeight)
      nativeExit = getComputedStyle(node).getPropertyValue('--native-exit').trim() === '1'
      paint()
    }
    const observer = new ResizeObserver(measure)
    function stop() {
      window.removeEventListener('scroll', paint)
      observer.disconnect()
      last = NaN
      node.style.removeProperty('--glass-travel')
    }
    function sync() {
      stop()
      if (!phone.matches || !motion.matches) return
      measure()
      observer.observe(node)
      window.addEventListener('scroll', paint, { passive: true })
    }
    sync()
    phone.addEventListener('change', sync)
    motion.addEventListener('change', sync)
    return () => {
      stop()
      phone.removeEventListener('change', sync)
      motion.removeEventListener('change', sync)
    }
  }, [])
  return glass
}

export default function Hero() {
  const gallery = useShowcase()
  const glass = usePhoneGlass()
  const [firstName, ...familyName] = profile.name.split(' ')
  return (
    <section className="opening" aria-label="Featured projects">
      <header className="introduction wrap">
        <div ref={glass} className="phone-glass" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="intro-content">
          <Link className="intro-profile" href="/about">
            <Image src={profile.portrait} alt="" width={50} height={50} />
            About me <Arrow />
          </Link>
          <h1>
            {firstName} <span>{familyName.join(' ')}</span>
          </h1>
          <p>{profile.title}</p>
          <Link className="intro-current" href="/work/two-connect">
            Currently at Two Connect <Arrow />
          </Link>
          <div className="intro-actions">
            <a className="intro-work" href="#selected">
              View work <Arrow dir="down" />
            </a>
            <Link href="/contact">
              Get in touch <Arrow />
            </Link>
          </div>
        </div>
      </header>
      <div className="selection-bar wrap" id="selected">
        <h2>
          <a href={'#' + featured[0].slug}>
            Selected work <Arrow dir="down" />
          </a>
        </h2>
        <Link href="/work">
          All {projects.length} projects <Arrow dir="right" />
        </Link>
      </div>
      <div className="highlights" ref={gallery}>
        {featured.map((item, i) => (
          <ProjectShowcase key={item.slug} project={item} index={i} />
        ))}
      </div>
    </section>
  )
}
