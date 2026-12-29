import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ParametricGeometry } from 'three/examples/jsm/geometries/ParametricGeometry.js'
import type { Studio, Exhibit } from '@/lib/spatial/stage'
import { directions, type Direction } from './directions'

const tau = Math.PI * 2
const { cos, sin, pow, abs } = Math

// A virtual strip-light studio. Analytic reflections keep the artwork independent
// of environment downloads and let the highlights follow the viewer's rotation.
function enamel(color: string, polish = 1) {
  return new T.ShaderMaterial({
    uniforms: { tint: { value: new T.Color(color) }, gloss: { value: polish } },
    side: T.DoubleSide,
    vertexShader: `
    varying vec3 vNormalView;
    void main() {
      vNormalView=normalMatrix*normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec3 vNormalView;
    uniform vec3 tint;
    uniform float gloss;
    float strip(float v,float width){return 1.-smoothstep(0.,width,abs(v));}
    void main() {
      vec3 n=normalize(vNormalView)*(gl_FrontFacing?1.:-1.);
      vec3 r=reflect(vec3(0.,0.,-1.),n);
      float rim=pow(1.-abs(n.z),3.);
      float l=0.1+0.9*max(0.,dot(n,normalize(vec3(-.6,.82,.55))));
      float v=r.y+.48*r.x-.25*r.z;
      float exposure=.035+.17*step(.01,v)+.44*strip(v-.68,.44)+.2*strip(v+.66,.22);
      float lights=1.6*strip(v-.82,.10)+.46*strip(v-.55,.045)+.74*strip(v+.51,.05)+.86*strip(r.x+.32*r.y-.85,.13);
      vec3 metal=tint*exposure+mix(tint,vec3(1.),.47)*lights;
      vec3 clay=tint*l+vec3(.18)*pow(max(0.,dot(n,normalize(vec3(-.35,.55,.81)))),14.);
      vec3 result=mix(clay,metal,gloss)+rim*mix(tint,vec3(.94),.45)*.46;
      float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);
      gl_FragColor=vec4(max(vec3(.001),result+(.004+.024*result)*(grain-.5)),1.);
      #include <colorspace_fragment>
    }`,
  })
}

function sculpture(d: Direction) {
  const root = new T.Group()
  const polished = enamel(d.alloy),
    satin = enamel(d.alloy, 0.28),
    color = enamel(d.accent, 0.35)
  const ink = new T.MeshBasicMaterial({ color: d.ink }),
    accent = new T.MeshBasicMaterial({ color: d.accent })
  const assets = new Set<T.BufferGeometry>()
  const materials = new Set<T.Material>([polished, satin, color, ink, accent])
  function add(shape: T.BufferGeometry, mat: T.Material = polished) {
    assets.add(shape)
    materials.add(mat)
    const obj = new T.Mesh(shape, mat)
    root.add(obj)
    return obj
  }
  function box(x: number, y: number, z: number, r = 0.025) {
    return new RoundedBoxGeometry(x, y, z, 2, r)
  }
  function ring(radius: number, thickness: number, mat: T.Material = polished) {
    return add(new T.TorusGeometry(radius, thickness, 10, 140), mat)
  }
  function pipe(points: T.Vector3[], r: number, mat: T.Material = polished, loop = false) {
    return add(
      new T.TubeGeometry(new T.CatmullRomCurve3(points, loop), points.length * 2, r, 12, loop),
      mat,
    )
  }
  function times(n: number, fn: (t: number, i: number) => void) {
    for (let i = 0; i < n; i++) fn(i / n, i)
  }
  function surface(fn: (u: number, v: number, p: T.Vector3) => void, mat = polished) {
    return add(new ParametricGeometry((u, v, p) => fn(u * tau, v, p), 220, 72), mat)
  }
  switch (d.object) {
    case 'iris': {
      const blade = box(0.97, 0.075, 0.48, 0.032)
      times(84, (t, i) => {
        const a = t * tau,
          r = 0.74 + 0.075 * sin(3 * a)
        const m = add(blade, i >= 48 && i <= 57 ? color : polished)
        m.position.set(r * cos(a), r * sin(a), 0.22 * sin(3 * a))
        m.rotation.set(0, 0.52 * sin(3 * a + 0.9), a, 'ZYX')
        m.rotateX(0.55 + 0.42 * cos(a * 3))
      })
      root.rotation.set(-0.42, 0.4, -0.14)
      break
    }
    case 'folio': {
      const leaf = box(1.33, 1.9, 0.024, 0.01)
      times(41, (t, i) => {
        const m = add(leaf, i % 10 === 0 ? color : satin)
        m.rotation.z = (t - 0.5) * 1.95
        m.position.set(-0.56 * sin(m.rotation.z), 0.56 * cos(m.rotation.z) - 0.4, (t - 0.5) * 1.2)
      })
      root.rotation.set(-0.48, 0.5, 0.13)
      break
    }
    case 'loop':
      add(new T.TorusKnotGeometry(0.78, 0.24, 420, 32, 2, 3))
      root.rotation.set(0.18, 0.48, 0.24)
      break
    case 'signal':
    case 'wave': {
      const signal = d.object === 'signal'
      const count = signal ? 52 : 78
      times(count, (v, i) => {
        const xyz = []
        for (let j = 0; j <= 96; j++) {
          const x = j / 48 - 1,
            a = 5 * x + v * 5
          const y = signal
            ? (0.16 + 0.48 * pow(0.5 + 0.5 * cos(a * 1.35), 5)) *
              cos(a * 3) *
              Math.exp(-x * x * 1.95)
            : 0.39 * cos(a + 2 * sin(v * 4)) + 0.22 * sin(x * 3 + v * 9)
          xyz.push(new T.Vector3(x * 1.6, y + (v - 0.5) * 0.8, v * 1.65))
        }
        const g = new T.BufferGeometry().setFromPoints(xyz)
        const mat = new T.LineBasicMaterial({
          color: new T.Color(d.alloy).lerp(new T.Color(d.ink), v),
          transparent: true,
          opacity: 0.22 + 0.7 * v,
        })
        assets.add(g)
        materials.add(mat)
        root.add(new T.Line(g, mat))
        if (i === (signal ? 37 : 57)) pipe(xyz, 0.012, accent)
      })
      root.rotation.set(-0.25, signal ? -0.38 : 0.18, signal ? -0.14 : 0.08)
      break
    }
    case 'porcelain':
    case 'silk': {
      const vase = d.object === 'porcelain'
      surface((u, v, p) => {
        const a = u + v * 1.45,
          t = v * Math.PI
        const r = vase
          ? 0.5 + 0.33 * pow(sin(t), 2) + 0.066 * cos(32 * u)
          : 0.8 + 0.24 * sin(5 * u + 4 * v) + 0.07 * cos(13 * u + v)
        p.set(r * cos(a), (v - 0.5) * 2 + 0.14 * cos(u * 3) * sin(t + 0.7), r * sin(a))
      }, satin)
      root.rotation.set(0.46, -0.3, vase ? 0.2 : -0.47)
      break
    }
    case 'blocks': {
      const unit = box(0.4, 0.4, 0.4, 0.026)
      times(125, (t, i) => {
        const x = (i % 5) - 2,
          y = (Math.floor(i / 5) % 5) - 2,
          z = Math.floor(i / 25) - 2
        if ((x === 0 && y === 0) || (y === 0 && z === 0) || (z === 0 && x === 0)) return
        const m = add(unit, x + y + z > 3 ? polished : satin)
        m.position.set(x * 0.43, y * 0.43, z * 0.43)
        if (x === 2 && y === 2 && z === 2) m.position.addScalar(0.32)
      })
      root.rotation.set(0.53, -0.68, 0, 'XYZ')
      break
    }
    case 'light':
    case 'contour': {
      const flat = d.object === 'contour'
      const mat = new T.MeshBasicMaterial({ color: d.alloy })
      times(46, (t, i) => {
        const points: T.Vector3[] = []
        times(120, (u) => {
          const a = u * tau,
            r = 0.75 + 0.25 * cos(a * 3 + 2 * t) + 0.18 * t
          points.push(new T.Vector3(r * cos(a), r * sin(a), 0.38 * sin(a * 2 + 4 * t) + t))
        })
        pipe(points, flat ? 0.0045 : 0.009, i % 13 === 0 ? accent : flat ? mat : polished, true)
      })
      root.rotation.set(0.52, 0.56, flat ? 0.46 : 1.04)
      break
    }
    case 'turbine': {
      const fin = box(0.63, 0.13, 0.8, 0.046)
      times(32, (t, i) => {
        const a = t * tau,
          m = add(fin, i === 1 ? ink : polished)
        m.position.set(0.82 * cos(a), 0.82 * sin(a), 0)
        m.rotation.set(0.6, 0.1, a, 'ZYX')
      })
      ring(0.55, 0.085)
      ring(0.38, 0.022)
      ring(1.15, 0.023)
      root.rotation.set(0.62, 0.27, -0.32)
      break
    }
    case 'strata': {
      const piece = box(1.69, 0.048, 1.45, 0.02)
      times(39, (t, i) => {
        const m = add(piece, i === 30 ? accent : satin)
        m.position.set(0.14 * cos(6 * t), (t - 0.5) * 2, 0)
        m.rotation.y = 1.24 * sin(t * 4.2)
      })
      root.rotation.set(0.43, -0.22, 0.19)
      break
    }
    case 'eclipse':
    case 'globe': {
      const globe = d.object === 'globe'
      if (!globe) add(new T.SphereGeometry(0.83, 80, 56), enamel('#171b31', 0.92))
      times(globe ? 28 : 12, (t, i) => {
        const h = t * 2 - 1
        const m = ring(
          globe ? Math.sqrt(1 - h * h) * 1.05 : 1 + t * 0.48,
          globe ? 0.004 : 0.008,
          i === 8 ? accent : polished,
        )
        m.rotation.x = Math.PI / 2
        m.position.y = globe ? h * 1.05 : 0.03 * t
      })
      if (globe)
        times(18, (t) => {
          ring(1.05, 0.004).rotation.y = t * Math.PI
        })
      add(new T.SphereGeometry(0.105, 24, 20), accent).position.set(1.21, 0.04, 0.5)
      root.rotation.set(0.36, -0.14, 0.46)
      break
    }
    case 'punch': {
      const arm = box(0.34, 2.4, 0.46, 0.085)
      times(6, (t) => {
        add(arm, satin).rotation.z = t * Math.PI
      })
      root.rotation.set(0.51, -0.34, 0.16)
      break
    }
    case 'relay': {
      const node = new T.SphereGeometry(0.085, 18, 12)
      times(8, (t, i) => {
        const points: T.Vector3[] = []
        times(75, (f) => {
          const a = f * 5.5 + t * 2.7
          points.push(new T.Vector3(0.8 * cos(a), 2.1 * (f - 0.5) + 0.2 * t, 0.8 * sin(a)))
        })
        pipe(points, 0.022, i === 4 ? accent : polished)
        for (const v of [points[0], points[74]])
          add(node, i % 2 ? color : polished).position.copy(v)
      })
      root.rotation.set(-0.25, -0.25, -0.52)
      break
    }
    case 'tower': {
      const floor = box(1.38, 0.074, 1.38, 0.008)
      times(17, (t, i) => {
        const m = add(floor, i === 8 ? color : satin)
        m.position.y = (t - 0.5) * 2.65
        m.rotation.y = t * 1.7
        m.scale.setScalar(0.9 + 0.16 * cos(t * tau))
      })
      add(box(0.48, 2.51, 0.48), satin).position.y = -0.08
      root.rotation.set(0.49, -0.47, 0)
      break
    }
    case 'carbon': {
      const fin = box(0.035, 1, 1.12, 0.014)
      times(58, (t, i) => {
        const m = add(fin, i === 37 ? accent : polished)
        m.position.set((t - 0.5) * 2.3, 0.22 * sin(t * tau), 0)
        m.scale.y = 1.4 + 0.51 * cos(t * tau)
        m.rotation.x = t * Math.PI * 1.35
      })
      root.rotation.set(0.35, -0.66, -0.28)
      break
    }
    case 'spectrum': {
      const strip = box(0.072, 1.65, 0.34, 0.032)
      times(43, (t) => {
        const m = add(
          strip,
          enamel('#' + new T.Color().setHSL(0.04 + 0.84 * t, 0.88, 0.53).getHexString(), 0.51),
        )
        m.rotation.y = t * tau
        m.position.set(sin(t * tau) * 0.92, 0.38 * sin(3 * t * tau), cos(t * tau) * 0.92)
      })
      root.rotation.set(0.68, 0, -0.37)
      break
    }
    case 'track': {
      times(8, (t, i) => {
        const points: T.Vector3[] = []
        times(160, (u) => {
          const a = u * tau
          points.push(
            new T.Vector3(1.23 * sin(a), (0.44 + 0.42 * t) * sin(2 * a), 0.37 * cos(a) + 0.32 * t),
          )
        })
        pipe(points, 0.026, i === 4 ? ink : satin, true)
      })
      root.rotation.set(0.37, -0.42, 0.3)
      break
    }
    case 'spindle': {
      times(28, (t) => {
        const m = ring(0.24 + 0.78 * pow(abs(cos(t * Math.PI)), 1.6), 0.036, satin)
        m.rotation.x = Math.PI / 2
        m.position.y = (t - 0.5) * 2.45
      })
      root.rotation.set(0.42, 0, 0.4)
      break
    }
    case 'offset': {
      const hex = new T.CylinderGeometry(0.96, 0.96, 0.16, 6)
      times(10, (t, i) => {
        const m = add(hex, i === 6 ? ink : color)
        m.position.set(0.28 * cos(t * tau), 1.99 * (t - 0.5), 0)
        m.rotation.y = t * 1.4
      })
      root.rotation.set(0.69, 0.3, 0.2)
      break
    }
    case 'alloy': {
      surface((u, v, p) => {
        const a = v * tau
        const r = 0.83 + 0.3 * cos(a) + 0.094 * cos(14 * a + u * 5)
        p.set(r * cos(u), r * sin(u), 0.42 * sin(a) + 0.17 * sin(3 * u))
      })
      root.rotation.set(0.6, 0.15, -0.16)
      break
    }
    case 'crystal': {
      const chunk = new T.OctahedronGeometry(0.28)
      times(42, (t, i) => {
        const a = t * 2.4 * 42,
          z = 2 * t - 1,
          r = Math.sqrt(1 - z * z)
        const m = add(chunk, i % 7 ? polished : satin)
        m.position.set(r * cos(a), z, r * sin(a)).multiplyScalar(0.84 + 0.19 * sin(i * 8))
        m.lookAt(0, 0, 0)
        m.scale.z = 1.4 + 0.74 * sin(a)
      })
      root.rotation.x = 0.32
      break
    }
    case 'ribbon': {
      surface((u, t, p) => {
        const v = t - 0.5
        const r = 0.84 + v * 0.78 * cos(1.5 * u)
        p.set(r * cos(u), r * sin(u), v * 0.8 * sin(1.5 * u) + 0.33 * sin(3 * u))
      })
      root.rotation.set(-0.49, 0.55, 0.2)
      break
    }
  }
  const bounds = new T.Box3().setFromObject(root, true)
  const center = bounds.getCenter(new T.Vector3())
  const group = new T.Group()
  root.position.sub(center)
  group.add(root)
  // Fit every rotation, including edge-on views, without changing scale mid-drag.
  root.updateMatrixWorld(true)
  const vertex = new T.Vector3()
  let radiusSquared = 0
  root.traverse((child) => {
    if (!(child instanceof T.Mesh || child instanceof T.Line)) return
    const positions = child.geometry.getAttribute('position')
    for (let i = 0; i < positions.count; i++) {
      vertex.fromBufferAttribute(positions, i).applyMatrix4(child.matrixWorld)
      radiusSquared = Math.max(radiusSquared, vertex.lengthSq())
    }
  })
  return {
    group,
    radius: Math.sqrt(radiusSquared),
    dispose: () => {
      assets.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
    },
  }
}

export function exhibit({ canvas, scene, paint }: Studio): Exhibit {
  let current = -1,
    artwork: ReturnType<typeof sculpture> | undefined
  let yaw = 0,
    tilt = 0,
    x = 0,
    y = 0,
    phase = 0,
    drag = false,
    paused = false
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const start = (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return
    drag = true
    x = e.clientX
    y = e.clientY
    canvas.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => {
    if (!drag || !e.isPrimary) return
    yaw += (e.clientX - x) * 0.012
    tilt += (e.clientY - y) * 0.009
    x = e.clientX
    y = e.clientY
    paint()
  }
  const end = () => {
    drag = false
    paint()
  }
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('lostpointercapture', end)
  reduce.addEventListener('change', paint)
  function clear() {
    if (!artwork) return
    scene.remove(artwork.group)
    artwork.dispose()
  }
  return {
    update(index, stop) {
      paused = stop === 1
      if (index !== current) {
        clear()
        current = index
        artwork = sculpture(directions[index])
        scene.add(artwork.group)
        yaw = 0
        tilt = 0
        phase = 0
      }
      paint()
    },
    frame(ratio, dt) {
      if (!artwork) return false
      const { group, radius } = artwork
      const moving = !paused && !reduce.matches && !drag
      if (moving) phase += dt
      group.rotation.set(
        tilt + 0.11 * sin(phase * 0.55),
        yaw + 0.38 * sin(phase * 0.42),
        0.07 * sin(phase * 0.68),
      )
      group.scale.setScalar((0.91 * Math.min(1, ratio)) / radius)
      return moving
    },
    dispose() {
      clear()
      canvas.removeEventListener('pointerdown', start)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('lostpointercapture', end)
      reduce.removeEventListener('change', paint)
    },
  }
}
