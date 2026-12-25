import { CanvasTexture, SRGBColorSpace } from 'three'

// Etched symbols for the six boards behind the booking screen, on a 24-unit grid.
const symbols = [
  'M6 4Q6 2 8 2H16Q18 2 18 4V20Q18 22 16 22H8Q6 22 6 20ZM9 6H15M9 10H13M10 19H14',
  'M9 3H15V9H9ZM2 15H8V21H2ZM16 15H22V21H16ZM12 9V12M5 15V12H19V15',
  'M4 6C4 1 20 1 20 6S4 11 4 6V18C4 23 20 23 20 18V6M4 12C4 17 20 17 20 12',
  'M3 9Q5 12 3 15M7 6Q11 12 7 18M12 4Q17 12 12 20M17 2Q24 12 17 22',
  'M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6ZM8 12L11 15L16 9',
  'M5 17C0 16 1 8 6 8C8 0 19 2 19 9C24 10 23 17 19 17M12 22V10M8 14L12 10L16 14',
]

export function boardTexture(layer: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 768
  const ctx = canvas.getContext('2d')!
  ctx.scale(4, 4)
  ctx.strokeStyle = ctx.fillStyle = '#ffede3'
  ctx.lineWidth = 0.6
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.globalAlpha = 0.58
  for (let i = 0; i < 6; i++) {
    const x = 18 + i * 12
    ctx.stroke(new Path2D(`M${x} 3V27L${33 + i * 6} 46V66 M${x} 189V165L${33 + i * 6} 146V126`))
    ctx.fillRect(x - 1.6, 3, 3.2, 10)
    ctx.fillRect(x - 1.6, 179, 3.2, 10)
    ctx.fillRect(7, 74 + i * 8, 7, 2)
    ctx.fillRect(82, 74 + i * 8, 7, 2)
  }
  ctx.globalAlpha = 1
  ctx.strokeRect(18, 66, 60, 60)
  ctx.translate(27, 75)
  ctx.scale(1.75, 1.75)
  ctx.lineWidth = 1.6
  ctx.stroke(new Path2D(symbols[layer - 1]))
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
