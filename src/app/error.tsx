'use client'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="wrap intro">
      <h1>Something went wrong.</h1>
      <button className="primary" onClick={reset}>
        Try again
      </button>
    </section>
  )
}
