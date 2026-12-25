// Run after rendering. Hold the resolved shot over the wipe on standalone players.
import { execFileSync } from 'node:child_process'
import { readdirSync, existsSync } from 'node:fs'
import sharp from 'sharp'

for (const slug of readdirSync('public/assets')) {
  const base = 'public/assets/' + slug
  if (!existsSync(base + '/film.mp4')) continue
  const frame = execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-ss',
      '11.2',
      '-i',
      base + '/film.mp4',
      '-frames:v',
      '1',
      '-f',
      'image2pipe',
      '-vcodec',
      'png',
      '-',
    ],
    { maxBuffer: 12000000 },
  )
  await sharp(frame)
    .webp({ quality: 92, smartSubsample: true })
    .toFile(base + '/outcome.webp')
}
