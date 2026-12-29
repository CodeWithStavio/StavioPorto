'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { usePathname } from 'next/navigation'
import { inlays, projectColor } from '@/lib/project-colors'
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
  const [, page, slug] = (usePathname() ?? '').split('/')
  const pose = ['', 'work', 'about', 'contact', 'lab', 'expertise'].indexOf(page)
  const [preview, setPreview] = useState<string>()
  if (page === 'themes') return <>{children}</>
  const project = (page === 'work' && slug) || preview || 'rings'
  const glassStyle = page === 'work' ? { '--glass-color': projectColor(project) } : undefined
  return (
    <Preview.Provider value={setPreview}>
      <div
        className="backdrop"
        aria-hidden="true"
        style={!page && preview ? { color: projectColor(preview) } : undefined}
      >
        <Canvas
          load={load}
          value={pose < 0 ? 1 : pose}
          focus={inlays[project] ?? inlays.rings}
          still
        />
      </div>
      {page && (
        <div
          aria-hidden="true"
          className="page-glass"
          data-page={page}
          style={glassStyle as CSSProperties | undefined}
        />
      )}
      {children}
    </Preview.Provider>
  )
}
