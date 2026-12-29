import type { ReactNode } from 'react'

export default function MacBook({ product, children }: { product: string; children: ReactNode }) {
  return (
    <span className="macbook" data-product={product}>
      <span className="mac-lid">
        <span className="mac-display">{children}</span>
      </span>
      <span className="mac-base" aria-hidden="true" />
    </span>
  )
}
