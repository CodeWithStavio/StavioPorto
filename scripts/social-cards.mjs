// Node 22.18+ and Chrome. Pass route keys to render only those cards.
import { mkdir, readFile } from 'node:fs/promises'
import { stripTypeScriptTypes } from 'node:module'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { expertise, profile, projects } from '../src/constants.ts'
import { projectColor, projectPalette } from '../src/lib/project-colors.ts'

const cards = [
  ['home', profile.name, profile.title, 'identity'],
  ['about', 'About me', profile.name, 'portrait'],
  ['contact', 'Get in touch', profile.email, 'identity'],
  [
    'work',
    'Work',
    'Mobile, web and AI projects',
    'strips',
    'rings',
    ['rings', 'two-connect', 'head2toes'],
  ],
  ['lab', 'Research lab', 'Wave and FUSE', 'lab', 'wave'],
  ...expertise.map(({ slug, name }) => [
    'expertise-' + slug,
    name,
    profile.name,
    'expertise',
    { 'full-stack': 'two-connect', 'cross-platform': 'rings', 'ai-machine-learning': 'wave' }[slug],
  ]),
]
for (const project of projects) {
  const { slug, title, subject } = project
  cards.push(['work-' + slug, title, subject, slug === 'wave' ? 'research' : 'case', slug])
}

const font = await readFile(
  'node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
)
await mkdir('public/social', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
  })
  // Draw the site's own Three.js lighting without requiring a running Next server.
  await page.route('http://cards.local/**', async (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: layout(font) })
    if (path.startsWith('/lib/'))
      return route.fulfill({
        contentType: 'text/javascript',
        body: stripTypeScriptTypes(await readFile('src' + path + '.ts', 'utf8')),
      })
    if (path.startsWith('/three/'))
      return route.fulfill({
        path: 'node_modules/three/build/' + path.split('/').pop(),
        contentType: 'text/javascript',
      })
    return route.fulfill({ path: 'public' + path })
  })
  await page.goto('http://cards.local/')
  await page.evaluate(async () => {
    const { mount } = await import('/lib/spatial/stage')
    const { backdrop } = await import('/lib/spatial/backdrop')
    await new Promise((resolve) => {
      window.lighting = mount(
        document.querySelector('canvas'),
        (studio) => {
          const lighting = backdrop(studio)
          // Settle the site's colour interpolation in one frame for a deterministic still.
          return { ...lighting, frame: (ratio) => lighting.frame(ratio, 10) }
        },
        resolve,
      )
    })
  })
  const requested = process.argv.slice(2)
  for (const [slug, title, subtitle, kind, project, art] of cards) {
    if (requested.length && !requested.includes(slug)) continue
    const ink = project ? projectColor(project) : '#ff502e'
    const accent = project ? projectPalette(project)['--action-link'] : ink
    const pictures = {
      case: ['/scenes/' + project + '.webp'],
      portrait: ['/assets/Me.webp'],
      strips: kind === 'strips' ? art.map((key) => key === 'head2toes' ? '/assets/head2toes/screens/play-storefront.webp' : '/scenes/' + key + '.webp') : [],
      research: ['/assets/wave/preview.webp'],
      lab: ['/scenes/fuse.webp', '/assets/wave/preview.webp'],
      'expertise-cross-platform': [
        '/assets/offerly/iphone/nearby.webp',
        '/assets/rings/iphone/book.webp',
      ],
      'expertise-full-stack': ['/assets/two-connect/screens/orders.webp'],
      'expertise-ai-machine-learning': ['/assets/wave/outcome.webp'],
    }
    const images = pictures[slug] ?? pictures[kind] ?? []
    await page.evaluate(
      async ({ slug, title, subtitle, kind, images, ink, accent }) => {
        const main = document.querySelector('main')
        main.className = kind
        main.id = slug
        main.style.setProperty('--ink', ink)
        main.style.setProperty('--accent', accent)
        const figure = document.querySelector('figure')
        figure.replaceChildren(...images.map((src) => Object.assign(new Image(), { src })))
        const heading = document.querySelector('h1')
        heading.textContent = title.replaceAll('-', '‑')
        document.querySelector('p').textContent = subtitle
        document.querySelector('small').textContent = slug.startsWith('work-')
          ? 'Case study'
          : kind === 'expertise'
            ? 'Expertise'
            : ''
        window.lighting.update(kind === 'identity' ? 0 : 1, parseInt(ink.slice(1), 16))
        await Promise.all([...figure.children].map((img) => img.decode()))
        await document.fonts.ready
        const section = document.querySelector('section')
        for (
          let size = slug === 'home' ? 172 : kind === 'identity' ? 155 : 140;
          size >= 64;
          size -= 2
        ) {
          heading.style.fontSize = size + 'px'
          if (heading.scrollWidth <= heading.clientWidth && section.offsetHeight <= 405) return
        }
        throw Error('Card does not fit ' + slug)
      },
      { slug, title, subtitle, kind, images, ink, accent },
    )
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    await sharp(await page.screenshot())
      .resize(1200, 630)
      .jpeg({ quality: 92, mozjpeg: true, chromaSubsampling: '4:4:4' })
      .toFile('public/social/' + slug + '.jpg')
    console.log(slug)
  }
  // The exact same glass without motion while WebGL starts or is disabled.
  if (!requested.length) {
    await page.addStyleTag({
      content: 'main{width:100vw;height:100vh}header,section,figure{display:none}',
    })
    for (const [name, width, height] of [
      ['wide', 1440, 900],
      ['phone', 400, 850],
    ]) {
      await page.setViewportSize({ width, height })
      await page.evaluate(async () => {
        document.querySelector('main').className = 'identity'
        window.lighting.update(0, 0xff3517)
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      })
      await sharp(await page.screenshot())
        .resize(width)
        .webp({ quality: 91 })
        .toFile('public/assets/glass-' + name + '.webp')
    }
  }
} finally {
  await browser.close()
}

function layout(font) {
  return `<!doctype html>
  <script type="importmap">{"imports":{"three":"/three/three.module.js"}}</script>
  <style>
  @font-face{font-family:DM;src:url(data:font/woff2;base64,${font.toString('base64')});font-weight:100 1000}
  body{margin:0;background:#070708;color:#fafafa;font-family:DM}
  main{position:relative;width:1200px;height:630px;overflow:hidden;isolation:isolate}
  header{position:absolute;left:60px;top:52px;display:flex;align-items:center;gap:10px;font-size:43px;font-weight:770;letter-spacing:-.07em;line-height:1}
  canvas,figure,figure img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;margin:0}
  canvas{z-index:-2;opacity:.84}
  figure{z-index:-1}
  section{position:absolute;left:56px;top:55%;transform:translateY(-50%);width:610px}
  small{display:block;font-size:24px;letter-spacing:-.025em;margin:0 0 16px 5px;color:#e1e1e4;font-weight:540}
  small:empty{display:none}
  h1{font-size:140px;line-height:.96;letter-spacing:-.075em;font-weight:650;margin:0;text-wrap:balance}
  h1:after{content:'.';color:var(--accent)}
  p{margin:28px 0 0 5px;color:#f0f0f1;font-size:39px;font-weight:480;letter-spacing:-.04em;line-height:1.14;text-wrap:balance}
  .identity section{width:945px}
  .identity p{color:#c8d4e3}
  .case small,.research small{color:var(--accent)}

  #home section{width:850px}
  .identity canvas{opacity:1}
  .portrait figure{left:48%;width:52%;mask-image:linear-gradient(90deg,transparent,black 33%)}
  .portrait img{filter:grayscale(1) contrast(1.14);object-position:center 20%}
  .case figure{left:31%;width:71%;mask-image:linear-gradient(90deg,transparent,#0007 24%,black 53%)}
  .case canvas{opacity:.36}
  .case section{filter:drop-shadow(0 2px 16px #0009)}
  .case p{max-width:525px}
  #work-ee-institution figure{left:39%;width:65%}
  #work-head2toes figure{left:52%;width:45%;mask-image:none}
  #work-head2toes figure img{object-fit:contain}
  #work-head2toes section{width:525px}
  #work-ee-institution section{width:598px}
  .strips figure{left:46%;width:50%;top:22.35%;height:55.3%;overflow:hidden}
  .strips img{width:196px;object-position:87% 50%}
  .strips img:nth-child(2){left:202px;object-position:62% 50%}
  .strips img:last-child{left:404px;object-fit:contain;object-position:center}
  .strips section{width:500px}
  .research,.expertise{background:radial-gradient(ellipse at 91% 50%,color-mix(in srgb,var(--ink) 35%,#070708),transparent 58%)}
  .research figure{left:50%;width:46%;height:90%;top:5%}
  .research img{object-fit:contain;filter:drop-shadow(0 24px 30px #0008)}
  .lab figure{left:37%;width:63%}
  .lab img:first-child{mask-image:linear-gradient(90deg,transparent,black 69%)}
  .lab img+img{width:55%;top:14%;height:77%;left:20%;object-fit:contain;filter:drop-shadow(8px 26px 28px #000b)}
  .lab section{width:478px}
  #expertise-cross-platform section{width:545px}
  .expertise figure{left:57%;width:60%;height:auto;aspect-ratio:16/9;top:20%;transform:perspective(1200px) rotateY(-15deg) rotateZ(4deg)}
  .expertise img{border-radius:15px;object-fit:contain;filter:drop-shadow(0 20px 24px #0008)}
  #expertise-ai-machine-learning figure{width:48%;left:49%;top:24%}
  #expertise-cross-platform figure{inset:10% 5% 10% auto;height:80%;width:40%;transform:none}
  #expertise-cross-platform img{width:52%;rotate:-7deg}
  #expertise-cross-platform img+img{left:43%;rotate:8deg}
  </style>
  <main><canvas></canvas><figure></figure>
  <header><svg width="44" height="40" viewBox="0 0 35 32" fill="#ff502e"><path d="M9 1h26l-5 8H4L9 1ZM6 12h26l-5 8H1l5-8ZM5 23h21l-5 8H0l5-8Z"/></svg>Stavio</header>
  <section><small></small><h1></h1><p></p></section></main>`
}
