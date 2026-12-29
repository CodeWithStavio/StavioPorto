import { mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import { framePhone } from './phone-frame.mjs'
import sharp from 'sharp'

// Only resize for delivery. Preserve the entire capture, including transparent edges.
const assets = 'public/assets'
for (const folder of await readdir(assets, { withFileTypes: true })) {
  if (!folder.isDirectory()) continue
  const root = path.join(assets, folder.name)
  if (!(await readdir(root)).includes('screens')) continue
  // The Head2Toes listing artwork is already framed.
  const phone = folder.name !== 'head2toes' && (await readdir(root)).includes('iphone')
  if (phone) {
    for (const file of await readdir(path.join(root, 'screens'))) {
      if (file.endsWith('.webp'))
        await framePhone(path.join(root, 'screens', file), path.join(root, 'iphone', file))
    }
  }
  for (const [dir, size, quality] of [
    [phone ? 'iphone-thumbnails' : 'thumbnails', 1080, 89],
    ['index', 320, 84],
  ]) {
    await mkdir(path.join(root, dir), { recursive: true })
    for (const file of await readdir(path.join(root, 'screens'))) {
      if (!file.endsWith('.webp')) continue
      if (folder.name === 'head2toes' && !file.startsWith('play-')) continue
      const source = phone ? 'iphone' : 'screens'
      await sharp(path.join(root, source, file))
        .resize(size, size, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality, smartSubsample: true })
        .toFile(path.join(root, dir, file))
    }
  }
}
