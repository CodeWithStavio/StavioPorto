import * as T from 'three'
import type { Exhibit, Studio } from './stage'

// A single curved strip. Its width axis rotates about the spine, revealing the
// reverse of the sheet at each fold. Work in viewport units for art direction.
const vertexShader = `
uniform vec2 cursor;
uniform float progress, pose, aspect;
varying vec2 sheet;
varying vec3 point, normalAt;
vec3 surface(float t, float s) {
  float phase = pose * .73 + progress * 2.8;
  float bend = t * 5.3 - .16 + .43 * sin(phase);
  float twist = t * 5.9 - .87 + phase * .6 + .24 * cursor.y;
  float narrow = 1. - smoothstep(.5,1.25,aspect);
  float width = mix(.31,.235,smoothstep(.55,1.9,aspect));
  float x = .53 + .39 * cos(bend) + .065 * cursor.x + narrow * .07;
  float y = t + .04 * cursor.y;
  float z = .15 * sin(bend) + .09 * cos(2. * bend);
  float r = s * width;
  x += r * cos(twist) + .20 * r * r;
  y += r * ((.56 - .23*narrow) * sin(twist * 1.3) - .16);
  z += .56 * r * sin(twist) + .23 * r * r;
  return vec3((x-.5)*aspect, .5-y, z);
}
void main() {
  float s = uv.x * 2. - 1.;
  float t = mix(-.42,1.42,uv.y);
  point = surface(t,s);
  vec3 axis = surface(t+.001,s) - surface(t-.001,s);
  vec3 crosswise = surface(t,s+.001) - surface(t,s-.001);
  normalAt = normalize(cross(axis,crosswise));
  sheet = vec2(uv.x,t);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(point * 2.,1.);
}`

// Filter the fluting at grazing angles so the highlights merge rather than shimmer.
const fragmentShader = `
uniform vec2 cursor;
uniform float progress, aspect, light, pose;
uniform vec3 tint;
varying vec2 sheet;
varying vec3 point, normalAt;
float bell(float x) {return exp(-x*x);}
void main() {
  vec3 n = normalize(normalAt);
  if(n.z < 0.) n = -n;
  vec3 reflected = reflect(vec3(0.,0.,-1.),n);
  float across = sheet.x;
  float stripe = across * mix(48.,66.,smoothstep(.6,1.25,aspect));
  float blur = fwidth(stripe);
  float angle = 6.283185 * stripe;
  float rib = .5 + .5 * cos(angle);
  float relief = mix(.38, .08+.92*pow(rib,2.4),1.-smoothstep(.15,.83,blur));
  float tilt = dot(reflected,normalize(vec3(.82,.43,.20))) - .17*cursor.x;
  float gleam = .66 * bell((tilt-.45)*4.) + .88 * bell((tilt+.55)*7.);
  float rim = pow(1.-abs(n.z),2.);
  float edge = min(across,1.-across);
  float power = (.13 + .58*gleam + .32*rim) * (.13 + .87*relief);
  power *= .44 + .56*smoothstep(-.2,.26,point.z);
  power += .26 * (1.-smoothstep(.0,.003+fwidth(across),edge));
  float track = bell((sheet.y - mix(.16,.91,progress))*5.);
  // Keep the tint visible on both sides when a homepage film covers the highlight.
  float base = .22 + .36 * (1.-smoothstep(0.,1.,pose)) * smoothstep(.02,.38,progress);
  float accent = bell((stripe-3.)*.52)*mix(base,1.,track);
  vec3 metal = mix(vec3(.57,.60,.65),vec3(.31,.30,.29),light);
  vec3 fire = tint * (1.-.24*light);
  float alpha = min(.40,power*.46) + .44*accent;
  vec3 color = mix(metal,fire,min(1.,accent*4.));
  // Reserve contrast for the left column on desktop and stacked copy on phones.
  vec2 screen = vec2(.5+point.x/aspect,.5-point.y);
  float column = smoothstep(.02,.13,screen.x) * (1.-smoothstep(.25,.39,screen.x));
  float phone = .49 + .45*smoothstep(.5,.8,screen.x)*(1.-smoothstep(.2,.41,screen.y));
  float contrast = mix(phone, 1.-.6*column, smoothstep(.7,1.2,aspect));
  alpha = min(alpha,.5) * contrast * (1.-.23*light);
  gl_FragColor = vec4(color*alpha,alpha);
}`

export function backdrop({ scene, paint }: Studio): Exhibit {
  const pointer = new T.Vector2()
  const tint = new T.Color()
  const uniforms = {
    cursor: { value: new T.Vector2() },
    progress: { value: 0 },
    pose: { value: 0 },
    aspect: { value: 1 },
    light: { value: 0 },
    tint: { value: new T.Color() },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    side: T.DoubleSide,
  })
  const band = new T.Mesh(new T.PlaneGeometry(1, 1, 46, 192), material)
  band.frustumCulled = false
  scene.add(band)

  let progress = 0,
    pose = 0,
    first = true
  function move(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return
    pointer.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight)
    paint()
  }
  function rest() {
    pointer.set(0, 0)
    paint()
  }
  function scroll() {
    const total = document.documentElement.scrollHeight - innerHeight
    progress = total > 0 ? T.MathUtils.clamp(scrollY / total, 0, 1) : 0
    paint()
  }
  const size = new ResizeObserver(scroll)
  size.observe(document.body)
  const theme = new MutationObserver(paint)
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  window.addEventListener('pointermove', move, { passive: true })
  document.addEventListener('pointerleave', rest)
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('resize', scroll)
  scroll()
  return {
    update(index, color) {
      // The material writes display RGB directly into the transparent canvas.
      tint.setHex(color, T.LinearSRGBColorSpace)
      pose = index
      scroll()
    },
    frame(aspect, delta) {
      const blend = first ? 1 : 1 - Math.exp(-delta * 9)
      first = false
      const u = uniforms
      u.aspect.value = aspect
      u.light.value = document.documentElement.classList.contains('dark') ? 0 : 1
      u.cursor.value.lerp(pointer, blend)
      u.tint.value.lerp(tint, blend)
      u.progress.value += (progress - u.progress.value) * blend
      u.pose.value += (pose - u.pose.value) * blend
      return (
        Math.abs(u.progress.value - progress) +
          Math.abs(u.pose.value - pose) +
          Math.abs(u.tint.value.r - tint.r) +
          Math.abs(u.tint.value.g - tint.g) +
          Math.abs(u.tint.value.b - tint.b) +
          u.cursor.value.distanceTo(pointer) >
        0.0009
      )
    },
    dispose() {
      size.disconnect()
      theme.disconnect()
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', rest)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
    },
  }
}
