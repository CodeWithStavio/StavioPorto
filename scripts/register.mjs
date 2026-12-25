// Cover texture for the Excellent English home preview.
import { readFile, mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const root = 'public/assets/ee-institution/'
const output = root + 'register/'
await mkdir(output, { recursive: true })
const mark = await readFile(root + 'ee-logo-horizontal.svg', 'utf8')
const ivoryLogo = mark.replaceAll('#0E2130', '#FFF6DE')
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  const data = await page.evaluate(
    async (src) => {
      const ivory = new Image()
      ivory.src = src
      await ivory.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 1080
      canvas.height = 1350
      const c = canvas.getContext('2d')
      const ink = '#10283b',
        gold = '#ebb74c',
        paper = '#fff8e6'
      function fill(color, x, y, w, h) {
        c.fillStyle = color
        c.fillRect(x, y, w, h)
      }
      function write(txt, x, y, size, color = ink, face = 'Arial', weight = 500, align = 'left') {
        c.fillStyle = color
        c.font = weight + ' ' + size + 'px ' + face
        c.textAlign = align
        c.fillText(txt, x, y)
      }
      const cover = c.createLinearGradient(0, 0, 1050, 1280)
      cover.addColorStop(0, '#274c60')
      cover.addColorStop(0.54, '#0e293e')
      cover.addColorStop(1, '#081827')
      fill(cover, 0, 0, 1080, 1350)
      c.strokeStyle = '#c89c53'
      c.lineWidth = 3
      c.strokeRect(106, 45, 928, 1258)
      for (let j = 0; j < 39; j++) {
        c.beginPath()
        c.moveTo(107, 770 + j * 6)
        c.bezierCurveTo(442, 824 + j * 12, 535, 500 + j * 11, 1033, 722 + j * 8)
        c.lineWidth = j % 4 === 0 ? 3 : 2
        c.strokeStyle = j % 4 === 0 ? '#e4b66b' : '#9e804a'
        c.stroke()
      }
      c.drawImage(ivory, 163, 99, 433, 138)
      write('Student', 155, 441, 184, paper, 'Georgia')
      write('file', 154, 623, 186, paper, 'Georgia', 'italic')
      fill(gold, 815, 516, 152, 8)
      write('01', 964, 485, 80, gold, 'Georgia', 400, 'right')
      write('REG–0271', 161, 1169, 87, paper, 'Courier New', 700)
      write('CONVERSATION CLUB', 166, 1244, 44, gold, 'Courier New', 700)
      const edge = c.createLinearGradient(0, 0, 116, 0)
      edge.addColorStop(0, '#0001')
      edge.addColorStop(0.46, '#0003')
      edge.addColorStop(1, '#0000')
      fill(edge, 0, 0, 116, 1350)
      return canvas.toDataURL('image/png').split(',')[1]
    },
    'data:image/svg+xml;base64,' + Buffer.from(ivoryLogo).toString('base64'),
  )
  await sharp(Buffer.from(data, 'base64'))
    .webp({ quality: 92 })
    .toFile(output + '0.webp')
} finally {
  await browser.close()
}
