'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { inlays } from '@/lib/project-colors'
import Canvas from './Canvas'
import './backdrop.css'

const load = async () => (await import('@/lib/spatial/backdrop')).backdrop
const Preview = createContext<(slug?: string) => void>(() => {})

export function useBackdropProject(slug?: string) {
  const preview = useContext(Preview)
  useEffect(() => {
    preview(slug)
    return () => preview()
  }, [preview, slug])
}

export default function Backdrop({ children }: { children: ReactNode }) {
  const [, page, slug] = usePathname().split('/')
  const pose = ['', 'work', 'about', 'contact', 'lab', 'expertise'].indexOf(page)
  const [preview, setPreview] = useState<string>()
  const project = (page === 'work' || page === 'films') && slug ? slug : preview
  return (
    <Preview.Provider value={setPreview}>
      <div className="backdrop" aria-hidden="true">
        <Canvas
          load={load}
          value={Math.max(0, pose)}
          focus={inlays[project || 'rings'] ?? inlays.rings}
          still
        />
      </div>
      {children}
    </Preview.Provider>
  )
}
