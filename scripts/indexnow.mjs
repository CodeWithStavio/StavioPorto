import env from '@next/env'
import { readdir, readFile, unlink, writeFile } from 'node:fs/promises'

// The build only prepares proof of ownership. Sending URLs is a separate release step.
env.loadEnvConfig(process.cwd())
// This public value is served verbatim at the canonical host. It is not a credential.
const key = process.env.INDEXNOW_KEY?.trim() || 'cbf4721a6d79e6141ca3cbe4e1b6a70d'
const args = process.argv.slice(2)
const origin = 'https://www.stavio.dev'
const filename = key ? 'indexnow-' + key + '.txt' : ''
const keyLocation = origin + '/' + filename

if (key && !/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
  throw new Error('Use a dedicated IndexNow key with 8–128 letters, digits or hyphens.')
}

async function prepare() {
  for (const name of await readdir('public')) {
    const oldKey = name.match(/^indexnow-([a-zA-Z0-9-]{8,128})\.txt$/)?.[1]
    if (!oldKey || name === filename) continue
    // Only retire proofs written by this script when the key is rotated.
    if ((await readFile('public/' + name, 'utf8')) === oldKey) await unlink('public/' + name)
  }
  if (key) await writeFile('public/' + filename, key, 'utf8')
}

async function read(url, type) {
  const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) })
  if (res.status !== 200 || !res.headers.get('content-type')?.includes(type)) {
    throw new Error(
      'Expected HTTP 200 and ' +
        type +
        ' for ' +
        (url === keyLocation ? 'the proof file' : url) +
        ', got ' +
        res.status,
    )
  }
  if (/noindex|none/i.test(res.headers.get('x-robots-tag') ?? '')) {
    throw new Error('Indexing blocked by X-Robots-Tag.')
  }
  return res.text()
}

async function notify() {
  const submit = args.includes('--submit')
  const paths = [...new Set(args.filter((arg) => arg !== '--submit'))]
  if (!paths.length || paths.some((path) => !/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(path))) {
    throw new Error('Supply changed paths, for example npm run seo:notify -- / /work/rings')
  }
  const sitemap = await read(origin + '/sitemap.xml', 'application/xml')
  const urlList = paths.map((path) => origin + path)
  for (const url of urlList) {
    if (!sitemap.includes('<loc>' + url + '</loc>')) throw new Error('Missing from sitemap: ' + url)
    const html = await read(url, 'text/html')
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1]
    if (!canonical || new URL(canonical).href !== url || /<meta [^>]*noindex/i.test(html)) {
      throw new Error('Check canonical URL and robots directives for ' + url)
    }
  }
  if (!key || (await read(keyLocation, 'text/plain')).trim() !== key) {
    throw new Error('Deploy the matching INDEXNOW_KEY proof file first.')
  }
  if (!submit) {
    console.log('Checked without submitting', urlList)
    return
  }
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ host: new URL(origin).hostname, key, keyLocation, urlList }),
    signal: AbortSignal.timeout(15000),
    redirect: 'error',
  })
  if (![200, 202].includes(response.status)) throw new Error('IndexNow returned ' + response.status)
  console.log('IndexNow received', urlList.length, 'URLs. HTTP', response.status)
}

if (args.length === 1 && args[0] === '--prepare') await prepare()
else await notify()
