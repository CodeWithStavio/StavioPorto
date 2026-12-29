import * as T from 'three'
import type { Exhibit, Studio } from './stage'

// The three cuts of the 35 × 32 wordmark, measured from their centres.
const cuts = [
  { x: 2, y: 11, width: 26 },
  { x: -1, y: 0, width: 26 },
  { x: -4.5, y: -11, width: 21 },
]

function prism(width: number) {
  // Inset the outline by the radius of the polished bevel.
  const half = width / 2 - 0.55
  const shape = new T.Shape()
  shape.moveTo(-half - 2.15, -3.45)
  shape.lineTo(half - 2.15, -3.45)
  shape.lineTo(half + 2.15, 3.45)
  shape.lineTo(-half + 2.15, 3.45)
  shape.closePath()
  return new T.ExtrudeGeometry(shape, {
    depth: 4.5,
    bevelSize: 0.55,
    bevelThickness: 0.55,
    bevelSegments: 5,
  }).translate(0, 0, -2.25)
}

// Shade in the local coordinates of each cut. The front, bevel and deep red
// internal reflections turn together without loading an environment map.
function lacquer(width: number, sweep: T.IUniform<number>) {
  return new T.ShaderMaterial({
    uniforms: { halfWidth: { value: width / 2 }, sweep },
    vertexShader: `
      varying vec3 p, n, view, local;
      void main() {
        p = position;
        local = normal;
        n = normalMatrix * normal;
        view = (modelViewMatrix * vec4(position, 1.)).xyz;
        gl_Position = projectionMatrix * vec4(view, 1.);
      }`,
    fragmentShader: `
      uniform float halfWidth, sweep;
      varying vec3 p, n, view, local;
      float line(float d, float w) {
        return 1. - smoothstep(0., w + fwidth(d), abs(d));
      }
      void main() {
        vec3 r = reflect(vec3(0., 0., -1.), normalize(n));
        float x = p.x - .625 * p.y;
        float u = x / halfWidth;
        float v = p.y * .25;
        float edge = min((halfWidth - abs(x)) * .85, 4. - abs(p.y));
        float reflection = view.x - .6 * view.y + .34 * r.x + .14 * r.y;
        float spec = line(reflection - sweep, .38);
        float neon = line(reflection + .67, .38) + .6 * line(reflection - .44, .28);
        float panel = reflection + .1 * u * u - .04 * v;
        float key = smoothstep(-.52, -.43, panel) * (1. - smoothstep(-.43, -.04, panel));
        float film = .65 * key + .25 * smoothstep(.72, 1., v) + .34 * spec;
        float red = .76 + .27 * v - .36 * u + .41 * neon;
        vec3 vermilion = vec3(1., .24, .045);
        vec3 enamel = vec3(.15, .012, .014) + vec3(.88, .145, .018) * red
          + vec3(.08, .16, .067) * smoothstep(1., 1.55, red)
          + vec3(.96, .89, .78) * film
          + vec3(.67, .18, .05) * exp(-max(0., edge) * 1.24)
          + vec3(.86, .68, .59) * line(edge - .56, .05);
        // A dark core between two luminous edges reads through the sides.
        float depth = abs(p.z);
        vec3 side = vec3(.12, .009, .003) + vermilion * (.16 + .38 * neon);
        side += vec3(.52, .11, .03) * line(depth - 1.82, .37);
        side += vec3(.8, .37, .16) * line(depth - 2.42, .16);
        side += vec3(.27, .06, .014) * line(depth - .7, .08);
        vec3 color = mix(side, enamel, smoothstep(.42, 1., abs(local.z)));
        float rim = 1. - abs(2. * abs(local.z) - 1.);
        float strip = line(r.y + .35 * r.x - .55, .48) + line(r.x - .42, .34);
        color += vec3(1., .74, .56) * rim * (.26 + strip + neon);
        color += vec3(.36, .28, .24) * spec + vec3(.64, .65, .6) * line(reflection - sweep, .07) * (.15 + rim);
        gl_FragColor = vec4(color, 1.);
      }`,
  })
}

// Backlight and fine cables of light follow the same gesture as the site ribbon.
function current(time: T.IUniform<number>) {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    premultipliedAlpha: true,
    uniforms: { time },
    vertexShader: `
      varying vec2 point;
      void main() {
        point = uv * 2. - 1.;
        gl_Position = vec4(point, .95, 1.);
      }`,
    fragmentShader: `
      uniform float time;
      varying vec2 point;
      void main() {
        float x = point.x;
        float y = point.y;
        float t = time;
        float arrival = smoothstep(0., .32, t);
        float pulse = exp(-32. * (t - .54) * (t - .54));
        float halo = exp(-6. * (2. * x*x + y*y)) * arrival;
        float light = halo * (.23 + .58 * pulse);
        float energy = 0.;
        for (int i = 0; i < 2; i++) {
          float signX = i == 0 ? 1. : -1.;
          float path = x * signX;
          float mid = .26 * sin(4.6 * x + .7 * signX + (1. - t) * 1.8) + .18 * x;
          float span = .13 + .11 * cos(6. * x + t * 2. + signX);
          float lane = (y - mid) / span;
          float wire = .5 + .5 * cos(28.27 * lane);
          float strands = mix(wire * wire, .3, smoothstep(.12, .26, fwidth(lane)));
          float wave = exp(-30. * pow(abs(path + 1.1 - 2.4 * t), 2.));
          float envelope = (1. - smoothstep(.15, 1., abs(lane))) * smoothstep(0., .15, t);
          energy += envelope * (.08 + strands) * (.27 + .92 * wave);
          light += exp(-8. * abs(y - mid)) * (.048 + .34 * wave);
        }
        vec3 rgb = vec3(1., .125, .025) * light + vec3(1., .29, .065) * energy;
        rgb *= (1. - smoothstep(.59, 1., abs(x))) * (1. - smoothstep(.7, 1., abs(y)));
        gl_FragColor = vec4(rgb, min(rgb.r, 1.));
      }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  mesh.frustumCulled = false
  return mesh
}

export function sentMark({ scene, canvas, paint }: Studio): Exhibit {
  const time = { value: 0 }
  const sweep = { value: -2 }
  const emblem = new T.Group()
  const pieces = cuts.map(({ width }) => new T.Mesh(prism(width), lacquer(width, sweep)))
  emblem.add(...pieces)
  scene.add(emblem, current(time))

  let sentAt = 0
  const target = new T.Vector2()
  const tilt = new T.Vector2()
  const surface = canvas.parentElement!
  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !sentAt) return
    const box = surface.getBoundingClientRect()
    target.set(
      (event.clientX - box.left) / box.width - 0.5,
      (event.clientY - box.top) / box.height - 0.5,
    )
    paint()
  }
  function reset() {
    target.set(0, 0)
    paint()
  }
  surface.addEventListener('pointermove', move)
  surface.addEventListener('pointerleave', reset)

  return {
    update(value) {
      sentAt = value
    },
    frame(aspect, delta) {
      // Compile the scene while sending. Only an accepted message starts the clock.
      const t = sentAt ? T.MathUtils.clamp((performance.now() - sentAt) / 1080, 0, 1) : 0
      time.value = t
      tilt.lerp(target, 1 - Math.exp(-delta * 12))
      sweep.value = -1.8 + 3.6 * T.MathUtils.smoothstep(t, 0.34, 1)
      const opening = (1 - t) ** 4
      emblem.scale.setScalar(0.046 * Math.min(1, aspect / 1.52))
      const settled = T.MathUtils.smoothstep(t, 0.45, 1)
      emblem.rotation.set(
        -0.32 + settled * tilt.y * 0.45 + 0.51 * opening,
        -0.38 + settled * tilt.x * 0.68 - 0.74 * opening,
        0.08 - 0.12 * opening,
      )
      pieces.forEach((piece, index) => {
        const { x, y } = cuts[index]
        const phase = T.MathUtils.clamp((t - index * 0.063) / 0.57, 0, 1)
        const travel = Math.min(0.999, (1 - phase) ** 3)
        const side = index === 1 ? 1 : -1
        piece.position.set(x + side * 32 * travel, y * (1 - travel), 7 * travel)
        piece.rotation.x = side * travel * 2.3
        piece.scale.set(1 - travel ** 3, 1 - travel, 1 - travel)
      })
      return (sentAt > 0 && t < 1) || tilt.distanceToSquared(target) > 0.00001
    },
    dispose() {
      surface.removeEventListener('pointermove', move)
      surface.removeEventListener('pointerleave', reset)
    },
  }
}
