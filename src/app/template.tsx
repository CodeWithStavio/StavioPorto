'use client'

import { useEffect } from 'react'
import { projects } from '@/constants'
import { usePathname, useRouter } from 'next/navigation'

export default function Template({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const router = useRouter()
  useEffect(() => {
    // Old shared demo links now lead to the corresponding project.
    if (path !== '/') return
    const slug = new URLSearchParams(location.search).get('project')
    const project = projects.find((item) => item.slug === slug)
    if (project || location.hash === '#interface') {
      const hash = location.hash === '#interface' ? '#interface' : ''
      router.replace('/work/' + (project ?? projects[0]).slug + hash)
    }
  }, [path, router])
  return <div className="enter">{children}</div>
}
