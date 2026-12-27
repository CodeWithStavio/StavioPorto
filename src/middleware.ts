import { NextResponse } from 'next/server'

// Temporary production gate. Remove this file when the portfolio is ready.
// Keep the response self-contained so the gate also covers direct asset URLs.
export function middleware() {
  if (process.env.VERCEL_ENV !== 'production') return NextResponse.next()

  return new Response(page, {
    status: 503,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'private, no-store, max-age=0',
      'Retry-After': '3600',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
    },
  })
}

const lines = Array.from({ length: 64 }, (_, i) => {
  const t = i / 63
  const x = 284 + 74 * Math.sin(t * Math.PI * 2)
  const y = 126 + 322 * t
  const angle = 25 + 158 * t
  return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="195" ry="76"
    transform="rotate(${angle.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`
}).join('')

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0b0b0c">
<title>Under maintenance — Stavio</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#0b0b0c;color:#f7f7f5;font:500 16px/1.5 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif}
main{margin:auto;width:min(88%,1440px);min-height:100vh;min-height:100svh;display:flex;flex-direction:column}
header{padding:clamp(22px,3.3vw,50px) 0;display:flex;align-items:center;gap:9px;font-size:26px;font-weight:700;letter-spacing:-.06em}
header svg,b{color:#ff5034}
section{flex:1;display:grid;grid-template-columns:56% 44%;align-items:center;padding-bottom:7vh}
h1{font-size:clamp(40px,7.4vw,120px);line-height:.96;letter-spacing:-.078em;margin:0;font-weight:600}
p{margin:28px 0 30px;font-size:clamp(17px,1.4vw,22px);color:#b9b9bf;letter-spacing:-.025em}
a{color:inherit;text-decoration:none;border-bottom:1px solid currentColor;display:inline-flex;align-items:center;gap:14px;min-height:46px;letter-spacing:-.025em;font-weight:550}
a:is(:hover,:focus-visible){color:#ff7259}
.art{width:100%;max-height:73vh}
@media(max-width:760px){
section{display:flex;flex-direction:column-reverse;align-items:stretch;justify-content:center;gap:4vh;padding:0 0 7vh}
.art{align-self:center;width:min(82%,36svh);max-height:35vh}
h1{font-size:min(13.8vw,84px)}
p{font-size:16px;margin:18px 0}
header{font-size:22px}
}
</style>
</head>
<body>
<main>
<header><svg width="26" height="24" viewBox="0 0 35 32" fill="currentColor" aria-hidden="true"><path d="M9 1h26l-5 8H4L9 1ZM6 12h26l-5 8H1l5-8ZM5 23h21l-5 8H0l5-8Z"/></svg>Stavio</header>
<section>
<div>
<h1>Under<br>maintenance<b>.</b></h1>
<p>My portfolio will be back online soon.</p>
<a href="/">Try again <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 10a9 9 0 1 0 0 5M21 3v7h-7"/></svg></a>
</div>
<svg class="art" viewBox="0 0 568 576" fill="none" stroke="url(#ink)" stroke-width="1.5" aria-hidden="true">
<defs><linearGradient id="ink" x2="1" y2=".6"><stop stop-color="#ff9770"/><stop offset=".5" stop-color="#ff4927"/><stop offset="1" stop-color="#872008"/></linearGradient></defs>
${lines}
</svg>
</section>
</main>
</body>
</html>`
