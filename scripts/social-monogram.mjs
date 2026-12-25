// Render a bevelled Stavio initial once, offline. Sharing clients only need the JPEG.
export async function monogram(page) {
  await page.route('http://render.local/**', (route) => {
    const path = new URL(route.request().url()).pathname
    return path === '/'
      ? route.fulfill({
          contentType: 'text/html',
          body: '<script type="importmap">{"imports":{"three":"/build/three.module.js"}}</script>',
        })
      : route.fulfill({ path: 'node_modules/three' + path })
  })
  await page.goto('http://render.local/')
  return page.evaluate(async () => {
    const T = await import('three')
    const { RoomEnvironment } = await import('/examples/jsm/environments/RoomEnvironment.js')
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setSize(1500, 1500)
    const scene = new T.Scene()
    const studio = new RoomEnvironment()
    const pmrem = new T.PMREMGenerator(renderer)
    const env = pmrem.fromScene(studio, 0.02)
    scene.environment = env.texture
    scene.environmentRotation.y = 0.48
    const camera = new T.OrthographicCamera(-258, 258, 258, -258, 1, 1600)
    camera.position.z = 1000
    const lit = (color, intensity, x, y, z) => {
      const strip = new T.DirectionalLight(color, intensity)
      strip.position.set(x, y, z)
      scene.add(strip)
    }
    lit(0xf6fbff, 2.8, -4, 6, 2)
    lit(0xff3d16, 5, 4, -3, -1)
    lit(0xd2dcff, 1, 3, 3, 3)

    // Two rotationally symmetric lobes with slanted terminals.
    const s = new T.Shape()
    s.moveTo(150, 101)
    for (const sign of [1, -1]) {
      const arc = (...coords) => s.bezierCurveTo(...coords.map((n) => n * sign))
      arc(134, 165, 83, 199, 0, 199)
      arc(-86, 199, -146, 154, -146, 83)
      arc(-146, 20, -109, -13, -32, -32)
      s.lineTo(27 * sign, -46 * sign)
      arc(55, -53, 66, -65, 66, -84)
      arc(66, -109, 40, -123, 3, -123)
      arc(-39, -123, -66, -106, -74, -74)
      s.lineTo(-150 * sign, -101 * sign)
    }
    const group = new T.Group()
    const metal = (color, roughness, metalness = 0.9) =>
      new T.MeshStandardMaterial({ color, metalness, roughness })
    const steel = metal(0xb7bdc6, 0.22)
    const graphite = metal(0x515761, 0.24)
    // A long softbox reflected across the cut face of the metal.
    const softbox = document.createElement('canvas')
    softbox.width = softbox.height = 512
    const ctx = softbox.getContext('2d')
    const gradient = ctx.createLinearGradient(94, 0, 410, 512)
    ;['#9197a3', '#fcfcff', '#c6cbd3', '#9297a3', '#e9edf4', '#fcfcff', '#939aa8'].forEach(
      (stop, i) => gradient.addColorStop(i / 6, stop),
    )
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 512, 512)
    const reflection = new T.CanvasTexture(softbox)
    reflection.colorSpace = T.SRGBColorSpace
    reflection.repeat.set(1 / 320, 1 / 410)
    reflection.offset.set(0.5, 0.5)
    const face = new T.MeshBasicMaterial({ map: reflection })
    const fire = metal(0xff3814, 0.24, 0.45)
    fire.emissive.set(0xff2907)
    fire.emissiveIntensity = 0.8
    for (let i = 0; i < 11; i++) {
      const front = i === 10
      const geom = new T.ExtrudeGeometry(s, {
        depth: front ? 17 : 8,
        curveSegments: 44,
        bevelSegments: 6,
        bevelThickness: front ? 3 : 1.75,
        bevelSize: front ? 3 : 1.75,
      })
      const mesh = new T.Mesh(
        geom,
        front ? [face, steel] : i >= 4 && i <= 6 ? fire : i % 2 ? graphite : steel,
      )
      mesh.position.z = (i - 5) * 15
      group.add(mesh)
    }
    group.rotation.set(-0.31, -0.6, -0.22, 'YXZ')
    group.position.x = 5
    scene.add(group)
    renderer.render(scene, camera)
    const src = renderer.domElement.toDataURL()
    env.dispose()
    studio.dispose()
    pmrem.dispose()
    renderer.dispose()
    return src
  })
}
