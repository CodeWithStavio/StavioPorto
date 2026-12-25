// Run with Node 22.18+ and Chrome. Pass individual route keys to render a subset.
import { readFile, mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { expertise, filmEditions, profile, projects } from '../src/constants.ts'
import { projectColor } from '../src/lib/project-colors.ts'
import { monogram } from './social-monogram.mjs'

const cards = [
  ['home', profile.name, profile.title],
  ['about', 'About me', 'Engineering, leadership and education'],
  ['contact', 'Let’s talk', profile.email],
  ['work', 'Selected work', 'Mobile apps, web platforms and applied AI', 'rings'],
  ['lab', 'Applied AI', 'Speech, news and fraud detection', 'wave'],
  ...expertise.map((item) => ['expertise-' + item.slug, item.name, profile.name, item.work[0]]),
]
for (const project of projects) {
  cards.push(['work-' + project.slug, project.title, project.subject, project.slug])
  for (const edition of filmEditions(project)) {
    cards.push([
      'films-' + edition.folder,
      project.title,
      edition.name + ' walkthrough',
      project.slug,
      edition.folder,
    ])
  }
}

async function data(file, type = 'image/webp') {
  return 'data:' + type + ';base64,' + (await readFile(file)).toString('base64')
}
const font = await data(
  'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  'font/woff2',
)
await mkdir('public/social', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
  })
  const requested = process.argv.slice(2)
  const selected = cards.filter(([slug]) => !requested.length || requested.includes(slug))
  const initial = selected.some((card) => !card[3]) ? await monogram(page) : null
  await page.setContent(`<style>
    @font-face{font-family:Manrope;src:url(${font});font-weight:200 800}
    body{margin:0;color:#fafaf9;background:#0b0c0e;font:600 26px Manrope;letter-spacing:-.04em}
    main{position:relative;isolation:isolate;width:1200px;height:630px;overflow:hidden;
      background:radial-gradient(ellipse 42% 71% at 79% 49%,var(--ink) -65%,transparent 93%)}
    header{position:absolute;top:50px;left:64px;font-size:48px;font-weight:780;letter-spacing:-.075em;line-height:1}
    h1 span{white-space:nowrap}
    header:after,h1 span:after{content:'';display:inline-block;width:.125em;height:.125em;background:var(--ink);margin-left:.055em}
    header:after{background:#ff5642}
    section{position:absolute;left:62px;top:55%;transform:translateY(-50%);width:605px}
    h1{font-size:112px;font-weight:655;line-height:.99;letter-spacing:-.064em;margin:0;text-wrap:balance;white-space:pre-line}
    p{margin:34px 0 0 4px;color:#d4d4d6;font-size:33px;font-weight:520;line-height:1.26;text-wrap:balance}
    small{display:block;color:#ceced2;margin:0 0 22px 4px;font:21px monospace;letter-spacing:.085em;text-transform:uppercase}
    small:empty{display:none}
    figure{position:absolute;inset:50px 38px 50px auto;width:500px;display:grid;place-items:center;margin:0}
    img{position:absolute;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 26px 26px #0008)}
    .initial figure{inset:26px 30px 26px auto;width:560px}
    .polish img{height:80%;transform-origin:50% 88%}
    .polish img:first-child{transform:translateX(-20%) rotate(-16deg)}
    .polish img:nth-child(2){transform:translateX(20%) rotate(16deg)}
    .polish img:last-child{transform:translateY(-4%) scale(1.09)}
    .film figure{width:580px;right:52px;transform:perspective(1300px) rotateY(-12deg) rotateZ(4deg)}
    .film img{height:auto;box-shadow:0 0 0 2px #ffffff42,0 17px 0 -7px #1a1b1e,0 18px 0 -7px #ffffff66;border-radius:20px}
    .film section{width:460px}
    svg{position:absolute;inset:0;z-index:-1;mask-image:linear-gradient(90deg,transparent 16%,black 90%);}
    </style>
    <main>
    <svg viewBox="0 0 1200 630" fill="none">${Array.from(
      { length: 48 },
      (_, i) =>
        `<path stroke="${i % 13 === 0 ? 'var(--ink)' : '#f9f8ff'}" stroke-opacity="${i % 13 === 0 ? 0.59 : 0.19}"
       d="M170 ${705 + i * 4} C${645 + i * 8} ${520 + i * 8} ${634 + i * 3} ${-60 + i * 7} 1320 ${-42 + i * 14}" />`,
    ).join('')}</svg>
    <header>Stavio</header>
    <section><small></small><h1></h1><p></p></section><figure></figure></main>`)
  for (const [slug, title, subtitle, project, film] of selected) {
    const kind = film
      ? 'film'
      : !project
        ? 'initial'
        : project === 'head2toes'
          ? 'polish'
          : 'object'
    const images =
      kind === 'polish'
        ? await Promise.all(
            [1, 2, 0].map((i) => data('public/assets/head2toes/shades/' + i + '-index.webp')),
          )
        : film
          ? [await data('public/assets/' + film + '/still.webp')]
          : project
            ? [await data('public/assets/' + project + '/preview.webp')]
            : [initial]
    await page.evaluate(
      async ({ slug, title, subtitle, kind, images, ink }) => {
        const main = document.querySelector('main')
        main.className = kind
        main.style.setProperty('--ink', ink)
        const heading = document.querySelector('h1')
        const words = title.replaceAll('-', '‑').split(' ')
        const last = document.createElement('span')
        last.textContent = words.pop()
        heading.replaceChildren(
          words.length ? words.join(' ') + (slug === 'home' ? '\n' : ' ') : '',
          last,
        )
        document.querySelector('small').textContent =
          kind === 'film'
            ? 'Product film'
            : slug.startsWith('work-')
              ? 'Case study'
              : slug.startsWith('expertise-')
                ? 'Expertise'
                : ''
        document.querySelector('p').textContent = subtitle
        const figure = document.querySelector('figure')
        figure.replaceChildren(...images.map((src) => Object.assign(new Image(), { src })))
        await Promise.all([...figure.children].map((img) => img.decode()))
        await document.fonts.ready
        const section = document.querySelector('section')
        for (let size = slug === 'home' ? 130 : 112; size >= 48; size -= 2) {
          heading.style.fontSize = size + 'px'
          if (heading.scrollWidth <= heading.clientWidth && section.offsetHeight < 409) return
        }
        throw Error('Card does not fit ' + slug)
      },
      { slug, title, subtitle, kind, images, ink: project ? projectColor(project) : '#ff5138' },
    )
    await sharp(await page.screenshot())
      .resize(1200, 630)
      .jpeg({ quality: 92, mozjpeg: true, chromaSubsampling: '4:4:4' })
      .toFile('public/social/' + slug + '.jpg')
  }
} finally {
  await browser.close()
}
