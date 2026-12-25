// Offline studio. Trace the air, glass and pigment separately so the bottle can
// turn through the strip lights without baking highlights into a colour map.
import * as T from 'three'

const renderer = new T.WebGLRenderer({ preserveDrawingBuffer: true, alpha: true })
renderer.setSize(1080, 1080)
const scene = new T.Scene()
const camera = new T.Camera()
const label = document.createElement('canvas')
label.width = label.height = 1024
const ctx = label.getContext('2d')
ctx.fillStyle = '#fff'
ctx.textAlign = 'center'
ctx.font = 'bold 190px Helvetica Neue, Arial'
ctx.letterSpacing = '-9px'
ctx.fillText('h2t', 512, 504)
ctx.font = '500 29px Helvetica Neue, Arial'
ctx.letterSpacing = '6px'
ctx.fillText('GEL COLOUR', 512, 580)
ctx.letterSpacing = '3px'
ctx.font = '32px Helvetica Neue, Arial'
ctx.fillText('13.5 ml', 512, 821)

const uniforms = {
  mark: { value: new T.CanvasTexture(label) },
  pigment: { value: new T.Color() },
  shot: { value: 0 },
  time: { value: 0 },
}
const material = new T.ShaderMaterial({
  uniforms,
  vertexShader: 'void main(){ gl_Position = vec4(position.xy,0.,1.); }',
  fragmentShader: await (await fetch('/studio.glsl')).text(),
})
scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), material))
export function render(index, progress, portrait = false) {
  uniforms.pigment.value.setHex([0xb61035, 0xe5979a, 0xee5c32, 0xaf765e, 0x7b2057, 0x382445][index])
  uniforms.shot.value = portrait === 'cutout' ? -2 : portrait ? -1 : index
  uniforms.time.value = progress
  renderer.render(scene, camera)
  return renderer.domElement.toDataURL(portrait === 'cutout' ? 'image/png' : 'image/jpeg', 0.97)
}
