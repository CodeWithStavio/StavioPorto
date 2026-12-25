// Only the optional photo picker needs LiteRT. Serve both SIMD variants locally.
import { copyFile, mkdir } from 'node:fs/promises'
const target = 'public/assets/head2toes/try-on/runtime'
await mkdir(target, { recursive: true })
for (const variant of ['', 'compat_']) {
  for (const ext of ['js', 'wasm']) {
    const file = 'litert_wasm_' + variant + 'internal.' + ext
    await copyFile('node_modules/@litertjs/core/wasm/' + file, target + '/' + file)
  }
}
