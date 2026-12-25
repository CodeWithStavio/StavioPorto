export const shades = [
  ['Bubbles Only', '#ae092e', 'Cool cherry red'],
  ['Ballet Slippers', '#ec9ca7', 'Soft blush pink'],
  ['Sunset', '#f05a32', 'Warm coral'],
  ['Sandstone', '#ac7158', 'Caramel nude'],
  ['Berry Crush', '#831553', 'Deep berry'],
  ['After Hours', '#392343', 'Smoky plum'],
]
export const finishes = ['Gloss', 'Matte', 'Shimmer']
export type Coat = { shade: number; finish: number }

// Fitted paths are in the original sample's coordinates. The detector is
// downloaded only for personal photos.
const sample = [
  'M111 282 C147 234 224 246 245 304 C268 360 229 500 197 554 C177 586 155 611 131 610 C92 609 68 545 64 504 C54 427 78 324 111 282Z',
  'M300 547 C350 490 440 519 449 590 C458 655 412 809 361 876 C317 933 269 927 248 864 C214 768 242 615 300 547Z',
  'M543 693 C584 636 666 643 694 711 C715 758 675 899 628 978 C570 1077 491 1097 470 1005 C447 919 483 777 543 693Z',
  'M821 790 C875 745 964 778 959 845 C954 899 889 1030 816 1090 C776 1123 743 1126 729 1076 C703 988 767 839 821 790Z',
]

function context(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d', { willReadFrequently: true })!
}

export function detectNails(photo: HTMLImageElement, signal: AbortSignal) {
  const small = context(256, 256)
  small.drawImage(photo, 0, 0, 256, 256)
  const pixels = small.getImageData(0, 0, 256, 256).data
  return new Promise<Float32Array>((resolve, reject) => {
    const worker = new Worker(new URL('./nails.worker.ts', import.meta.url))
    const release = () => {
      worker.terminate()
      clearTimeout(timeout)
      signal.removeEventListener('abort', cancel)
    }
    const cancel = () => {
      release()
      reject(new Error('Detection unavailable'))
    }
    const timeout = setTimeout(cancel, 30000)
    signal.addEventListener('abort', cancel, { once: true })
    worker.onerror = cancel
    worker.onmessage = ({ data }) => {
      if (!(data instanceof Float32Array) || data.length !== 256 * 256) return cancel()
      release()
      resolve(data)
    }
    worker.postMessage(pixels, [pixels.buffer])
  })
}

// Split a binary nail mask into connected regions so each nail can be styled
// separately. Ignore specks and order the controls left to right.
function regions(probabilities: Float32Array) {
  const size = 256
  const unseen = Uint8Array.from(probabilities, (p) => Number(p >= 0.5))
  const nails: { pixels: number[]; x: number }[] = []
  for (let i = 0; i < unseen.length; i++) {
    if (!unseen[i]) continue
    unseen[i] = 0
    const pixels = [i]
    let center = 0
    for (let n = 0; n < pixels.length; n++) {
      const p = pixels[n]
      center += p % size
      for (const q of [p - 1, p + 1, p - size, p + size]) {
        if (unseen[q] && Math.abs((q % size) - (p % size)) <= 1) {
          pixels.push(q)
          unseen[q] = 0
        }
      }
    }
    if (pixels.length > 55 && pixels.length < size * size * 0.34)
      nails.push({ pixels, x: center / pixels.length })
  }
  return nails
    .sort((a, b) => b.pixels.length - a.pixels.length)
    .slice(0, 5)
    .sort((a, b) => a.x - b.x)
}

// Smooth each component separately before scaling. Interpolating a raw
// 256px class label creates hard stair steps and mixes neighbouring nails.
function drawRegions(ctx: CanvasRenderingContext2D, nails: ReturnType<typeof regions>) {
  const small = context(256, 256)
  const labels = small.createImageData(256, 256)
  const kernel = [1, 4, 6, 4, 1]
  const coverage = new Float32Array(256 * 256)
  nails.forEach(({ pixels }, i) => {
    coverage.fill(0)
    for (const p of pixels) {
      const x = p % 256
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) {
          if (x + dx < 0 || x + dx > 255) continue
          const at = p + dx + 256 * dy
          if (at >= 0 && at < coverage.length) coverage[at] += kernel[dy + 2] * kernel[dx + 2]
        }
    }
    for (let p = 0; p < coverage.length; p++) {
      if (coverage[p] <= labels.data[p * 4 + 3]) continue
      labels.data[p * 4] = (i + 1) * 32
      labels.data[p * 4 + 3] = coverage[p]
    }
  })
  small.putImageData(labels, 0, 0)
  ctx.drawImage(small.canvas, 0, 0, ctx.canvas.width, ctx.canvas.height)
}

export function prepare(photo: HTMLImageElement, detected?: Float32Array) {
  const scale = Math.min(1, 1400 / Math.max(photo.naturalWidth, photo.naturalHeight))
  const w = Math.max(1, Math.round(photo.naturalWidth * scale)),
    h = Math.max(1, Math.round(photo.naturalHeight * scale))
  const ctx = context(w, h)
  ctx.drawImage(photo, 0, 0, w, h)
  const original = ctx.getImageData(0, 0, w, h)
  const mask = context(w, h)
  const nails = detected ? regions(detected) : null
  const count = nails ? nails.length : sample.length
  if (!count) return null
  if (nails) {
    drawRegions(mask, nails)
  } else {
    mask.scale(w / 1254, h / 1254)
    sample.forEach((path, i) => {
      mask.fillStyle = 'rgb(' + (i + 1) * 32 + ',0,0)'
      mask.fill(new Path2D(path))
    })
  }
  const labels = mask.getImageData(0, 0, w, h).data
  const pixels = Array.from({ length: count }, () => [] as number[])
  const light = new Float32Array(w * h)
  const ids = new Uint8Array(w * h)
  const { data } = original
  for (let p = 0; p < w * h; p++) {
    const idx = Math.round(labels[p * 4] / 32) - 1
    if (labels[p * 4 + 3] < 8 || !pixels[idx]) continue
    if (nails) {
      const t = Math.max(0, Math.min(1, (labels[p * 4 + 3] - 57) / 137))
      labels[p * 4 + 3] = 255 * t * t * (3 - 2 * t)
      if (!t) continue
    }
    ids[p] = idx + 1
    pixels[idx].push(p)
    light[p] = 0.299 * data[4 * p] + 0.587 * data[4 * p + 1] + 0.114 * data[4 * p + 2]
  }
  const centres = pixels.map((points) => {
    let x = 0,
      y = 0,
      total = 0
    for (const p of points) {
      total += light[p]
      x += p % w
      y += Math.floor(p / w)
    }
    const n = Math.max(1, points.length)
    return { x: x / n / w, y: y / n / h, mean: total / n }
  })
  // Keep the highlights and falloff of the actual nail plate under the pigment.
  const result = ctx.createImageData(w, h)
  result.data.set(data)
  function paint(canvas: HTMLCanvasElement, coats: Coat[]) {
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    pixels.forEach((points, i) => {
      const { shade, finish } = coats[i]
      const hex = shades[shade][1]
      const rgb = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
      const mean = centres[i].mean
      for (const p of points) {
        const alpha = labels[p * 4 + 3] / 255
        const rise = (light[p] - mean) / Math.max(28, 255 - mean)
        const glint = Math.max(0, (rise - 0.12) / 0.88)
        const diffuse = Math.max(
          0.31,
          Math.min(1.23, 1 + (light[p] - mean) / Math.max(56, mean * 0.38)),
        )
        const fleck =
          finish === 2 ? Math.pow(Math.abs(Math.sin(p * 53.47) * Math.cos(p * 1.77)), 16) * 0.76 : 0
        const spec = Math.min(1, (finish === 1 ? 0.06 : 0.98) * glint + fleck)
        for (let c = 0; c < 3; c++) {
          const base = rgb[c] * diffuse + data[p * 4 + c] * 0.026
          const color = base + (255 - base) * spec
          result.data[p * 4 + c] = data[p * 4 + c] * (1 - alpha) + color * alpha
        }
      }
    })
    canvas.getContext('2d')!.putImageData(result, 0, 0)
  }
  return {
    centres,
    paint,
    original: ctx.canvas,
    hit: (x: number, y: number) => ids[Math.floor(y * h) * w + Math.floor(x * w)] - 1,
  }
}
export type Manicure = NonNullable<ReturnType<typeof prepare>>
