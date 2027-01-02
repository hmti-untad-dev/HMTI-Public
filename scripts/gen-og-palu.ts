/**
 * Latar banner pratinjau tautan (src/lib/og-card.tsx): Teluk Palu malam dari Batu Gajah, dengan Teemo dan bebeknya.
 * Digambar dari pemandangan yang sama dengan footer (lib/dither.ts), 1 sel = 4 px. Jalankan ulang bila pemandangan,
 * Teemo, atau tata letak teks kartunya berubah:  npx tsx scripts/gen-og-palu.ts
 */
import { readFileSync } from 'node:fs'
import sharp from 'sharp'

import { createPalu } from '../src/lib/dither'
import { OG_BACKDROP, OG_SIZE, OG_TEXT } from '../src/lib/og-layout'
import { SPRITE } from '../src/lib/teemo'

const CELL = 4
const w = Math.ceil(OG_SIZE.width / CELL)
const h = Math.ceil(OG_SIZE.height / CELL)

// Warna tema gelap langsung dari tokens.css, supaya kartu selalu ikut situs.
const css = readFileSync('src/styles/tokens.css', 'utf8')
const dark = css.slice(css.lastIndexOf('--bg:'))
const token = (name: string) => {
  const hex = dark.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1]
  if (!hex) throw new Error(`Token ${name} tidak ditemukan`)
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
}
const palette = [token('--bg'), ...[1, 2, 3, 4, 5, 6].map((i) => token(`--dither-${i}`))]

const boxes = OG_TEXT.map((b) => ({ x: b.x / CELL, y: b.y / CELL, w: b.w / CELL, h: b.h / CELL }))
const tones = createPalu(w, h, true, boxes, w * 0.9).frame(6)
const raw = Buffer.alloc(w * h * 3)
tones.forEach((t, i) => raw.set(palette[t], i * 3))

/** Maskot dari sprite situs (scripts/teemo/gen.py), dibesarkan tanpa dihaluskan. */
const ZOOM = 3
const mascot = async (file: string, width: number, height: number) =>
  sharp(await sharp(`public/teemo/${file}`).extract({ left: 0, top: 0, width, height }).toBuffer())
    .resize(width * ZOOM, height * ZOOM, { kernel: 'nearest' })
    .png()
    .toBuffer()

async function main() {
  const [cat, duck] = await Promise.all([mascot('teemo-gelap.png', SPRITE.lebar, SPRITE.tinggi), mascot('bebek.png', 18, 15)])
  const big = await sharp(raw, { raw: { width: w, height: h, channels: 3 } })
    .resize(w * CELL, h * CELL, { kernel: 'nearest' })
    .png()
    .toBuffer()
  const info = await sharp(big)
    .extract({ left: 0, top: 0, ...OG_SIZE })
    .composite([
      { input: cat, left: 42, top: 346 },
      { input: duck, left: 222, top: 493 },
    ])
    .png({ palette: true, colours: 64, dither: 0, effort: 10 })
    .toFile(`src/assets/${OG_BACKDROP}`)
  console.log(`${OG_BACKDROP}: ${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} KB`)
}
void main()
