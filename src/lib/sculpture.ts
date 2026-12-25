import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// A radial array of machined fins. The twist and pitch change with the project.
const forms = [
  // twist, waves, depth, width, tilt X, tilt Y, roll
  [0.5, 2, 0.21, 1, 0.56, -0.5, -0.38],
  [1, 2, 0.54, 0.83, -0.46, 0.77, 0.38],
  [2.5, 5, 0.12, 1.03, -0.28, -0.18, 0.65],
  [0, 3, 0.45, 0.8, 0.78, 0.25, -0.6],
  [1.5, 3, 0.34, 0.98, 0.4, 0.46, 0.2],
]

// Fixed studio lighting in view space avoids an HDR download or an environment pass.
const vertexShader = `
varying vec3 n;
varying vec3 pos;
varying float enamel;
void main(){
  mat3 basis = mat3(instanceMatrix);
  vec3 norm = normal / vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
  n = normalMatrix * basis * norm;
  pos = position;
  enamel = instanceColor.r;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.);
}`
const fragmentShader = `
varying vec3 n;
varying vec3 pos;
varying float enamel;
float strip(float x, float center, float width, float feather) {
  return 1. - smoothstep(width,width+feather,abs(x-center));
}
void main(){
  vec3 N = normalize(n);
  vec3 R = reflect(vec3(0.,0.,-1.),N);
  float grazing = pow(1.-abs(N.z),3.);
  float soft = R.y + 0.32*R.x;
  float key = strip(soft,0.57,0.09,0.37);
  float edge = strip(R.x-0.18*R.z,-0.65,0.02,0.14);
  float kick = strip(soft,-0.68,0.018,0.12);
  float ao = mix(0.42,1.,smoothstep(0.13,0.52,max(abs(pos.x),abs(pos.z)*1.8)));
  vec3 steel = vec3(.23,.245,.27) + .28*N.y + vec3(.74,.74,.72)*key + .52*edge + .46*kick;
  steel += vec3(.34,.05,.025)*strip(R.x,.82,.04,.14);
  vec3 paint = vec3(.94,.16,.065)*(.74+.26*N.y+.24*key)+vec3(.35,.15,.09)*edge;
  vec3 finish = mix(steel,paint,enamel)*ao + .36*grazing + .22*strip(soft,.77,.007,.04);
  gl_FragColor = vec4(finish,1.);
}`

export function sculpture(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const camera = new THREE.OrthographicCamera(-1.85, 1.85, 1.85, -1.85, 0.1, 15)
  camera.position.z = 6
  const scene = new THREE.Scene()
  const geometry = new RoundedBoxGeometry(1.13, 0.066, 0.56, 2, 0.031)
  const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader })
  const fins = new THREE.InstancedMesh(geometry, material, 40)
  fins.frustumCulled = false
  scene.add(fins)
  const fin = new THREE.Object3D()
  for (let i = 0; i < fins.count; i++) {
    fins.setColorAt(i, new THREE.Color(i >= 25 && i <= 30 ? 0xffffff : 0x000000))
  }
  const current = [...forms[0]]
  function shape(index: number, ease = 1) {
    let distance = 0
    forms[index].forEach((value, i) => {
      const diff = value - current[i]
      current[i] += diff * ease
      distance += Math.abs(diff)
    })
    const [twist, waves, depth, width, x, y, z] = current
    for (let i = 0; i < fins.count; i++) {
      const t = (i / fins.count) * Math.PI * 2
      fin.position.set(1.08 * Math.cos(t), 1.08 * Math.sin(t), depth * Math.sin(waves * t))
      fin.rotation.set(0, twist * t + 0.45, t, 'ZYX')
      fin.scale.set(width, 1, 1)
      fin.updateMatrix()
      fins.setMatrixAt(i, fin.matrix)
    }
    fins.instanceMatrix.needsUpdate = true
    fins.rotation.set(x, y, z)
    return distance
  }
  return {
    shape,
    draw(size: number, x = 0, y = 0, roll = 0) {
      if (canvas.width !== size || canvas.height !== size) renderer.setSize(size, size, false)
      scene.rotation.set(x, y, roll)
      renderer.render(scene, camera)
    },
    dispose() {
      fins.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    },
  }
}
