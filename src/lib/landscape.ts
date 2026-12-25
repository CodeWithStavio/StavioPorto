import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { studio } from './studio'

export function landscape(
  host: HTMLElement,
  reduced: boolean,
  onLoss: () => void,
  choose: (index: number) => void,
) {
  let orbit = 0
  const stage = studio(host, reduced, onLoss, choose, (delta) => {
    orbit += delta * Math.PI * 1.6
  })
  const tag = host.querySelector<HTMLElement>('.tower-label')!
  const point = new T.Vector3()
  const city = new T.Group()
  stage.scene.add(city)
  const base = new T.Mesh(
    new RoundedBoxGeometry(5.96, 0.21, 5.96, 5, 0.1),
    new T.MeshStandardMaterial({ color: 0x35384e, metalness: 0.45, roughness: 0.36 }),
  )
  base.position.y = -0.12
  city.add(base)
  const cube = new RoundedBoxGeometry(0.65, 1, 0.65, 3, 0.066)
  const colors = ['#829bff', '#ff765d', '#ffc66a']
  const bars = Array.from({ length: 49 }, (_, i) => {
    const bar = new T.Mesh(cube, new T.MeshStandardMaterial({ roughness: 0.26, metalness: 0.17 }))
    bar.position.set(((i % 7) - 3) * 0.82, 0, (Math.floor(i / 7) - 3) * 0.82)
    city.add(bar)
    stage.targets.push(bar)
    return bar
  })
  let metric = 0,
    active = 0,
    values = bars.map(() => 0)
  const target = new T.Color()
  const highlight = new T.Color()
  city.position.y = -0.68
  city.rotation.x = 0.58
  city.rotation.y = -0.74
  stage.animate((ease, x, y) => {
    let distance = 0
    function step(a: number, b: number) {
      distance += Math.abs(a - b)
      return a + (b - a) * ease
    }

    city.rotation.y = step(city.rotation.y, -0.67 + orbit + x * 0.085)
    city.rotation.x = step(city.rotation.x, 0.54 + y * 0.08)
    bars.forEach((bar, i) => {
      const v = values[i]
      bar.scale.y = step(bar.scale.y, 0.06 + 2.18 * v)
      bar.position.y = bar.scale.y / 2
      const sameRow = Math.floor(i / 7) === Math.floor(active / 7)
      highlight.set(colors[metric])
      target
        .set(0x4654a0)
        .lerp(highlight, i === active ? 1 : Math.min(0.83, v * 0.68 + (sameRow ? 0.24 : 0)))
      target.multiplyScalar(i === active ? 1 : 0.38 + 0.49 * v)
      const mat = bar.material
      mat.color.lerp(target, ease)
      mat.emissive.set(colors[metric]).multiplyScalar(i === active ? 0.56 : 0.035)
      distance +=
        Math.abs(mat.color.r - target.r) +
        Math.abs(mat.color.g - target.g) +
        Math.abs(mat.color.b - target.b)
    })
    const bar = bars[active]
    point.set(bar.position.x, bar.scale.y, bar.position.z)
    city.localToWorld(point).project(stage.camera)
    const tx = ((1 + point.x) * host.clientWidth) / 2,
      ty = Math.max(24, ((1 - point.y) * host.clientHeight) / 2)
    tag.style.transform = 'translate(' + tx + 'px,' + ty + 'px) translate(-50%,-100%)'
    return distance > 0.002
  })
  return {
    dispose: stage.dispose,
    update(data: number[], index: number, mode: number) {
      const max = Math.max(...data, 1)
      values = data.map((n) => n / max)
      active = index
      metric = mode
      stage.invalidate()
    },
  }
}
