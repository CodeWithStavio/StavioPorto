// A short-lived worker for a single photo. No image bytes leave the browser.
import { loadAndCompile, loadLiteRt, Tensor } from '@litertjs/core'

self.onmessage = async ({ data }: MessageEvent<Uint8ClampedArray>) => {
  try {
    const root = '/assets/head2toes/try-on/'
    // In a worker, Emscripten otherwise resolves the binary next to Next's JS chunk.
    Object.assign(self, { Module: { locateFile: (name: string) => root + 'runtime/' + name } })
    await loadLiteRt(root + 'runtime/')
    const model = await loadAndCompile(root + 'nails.tflite', { accelerator: 'wasm' })
    const pixels = new Float32Array(256 * 256 * 3)
    for (let i = 0; i < 256 * 256; i++) {
      for (let channel = 0; channel < 3; channel++)
        pixels[i * 3 + channel] = data[i * 4 + channel] / 255
    }
    const input = new Tensor(pixels, [1, 256, 256, 3])
    const result = await model.run(input)
    self.postMessage(result[0].toTypedArray())
    result.forEach((tensor) => tensor.delete())
    input.delete()
    model.delete()
  } catch {
    self.postMessage(null)
  }
}
