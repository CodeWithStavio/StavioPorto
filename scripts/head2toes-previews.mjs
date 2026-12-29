// The Google Play artwork already contains a phone. Keep every poster uncropped.
import sharp from 'sharp'
import { featured } from '../src/constants.ts'

const edition = featured.find((project) => project.slug === 'head2toes').editions[0]
const width = 612
const gap = 18
const height = 1088
const posters = await Promise.all(
  edition.shots.slice(0, 3).map(async ([name], i) => ({
    input: await sharp('public/assets/head2toes/screens/' + name + '.webp')
      .resize({ width })
      .png()
      .toBuffer(),
    top: 0,
    left: i * (width + gap),
  })),
)
const cover = await sharp({
  create: { width: 3 * width + 2 * gap, height, channels: 4, background: '#0000' },
})
  .composite(posters)
  .png()
  .toBuffer()
for (const [file, size] of [
  ['public/scenes/head2toes.webp', 1872],
  ['public/assets/head2toes/preview.webp', 468],
]) {
  await sharp(cover).resize(size).webp({ quality: 92, smartSubsample: true }).toFile(file)
}
