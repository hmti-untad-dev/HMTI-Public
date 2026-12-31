/**
 * Latar banner pratinjau tautan (src/lib/og-card.tsx): Teluk Palu malam dari Batu Gajah, dengan Teemo dan bebeknya.
 * Digambar dari pemandangan yang sama dengan footer (lib/dither.ts), 1 sel = 4 px. Jalankan ulang bila pemandangan,
 * Teemo, atau tata letak teks kartunya berubah:  npx tsx scripts/gen-og-palu.ts
 */
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import sharp from 'sharp'

import { CatSit } from '../src/components/mascot/Cat'
import { Duck } from '../src/components/mascot/Duck'
import { createPalu } from '../src/lib/dither'
import { OG_BACKDROP, OG_SIZE, OG_TEXT } from '../src/lib/og-layout'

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

/** Maskot dirender dari komponennya sendiri; bagian yang di situs disembunyikan CSS (kelopak, mulut, bulu) dibuang. */
const mascot = (node: React.ReactElement, width: number) => {
  const svg = renderToStaticMarkup(node)
    .replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
    .replace(/<(rect|ellipse|polygon)[^>]*class="cat-(lid|yawn|fluff)[^>]*><\/\1>/g, '')
    .replaceAll('var(--cat)', '#000')
    .replaceAll('var(--ink)', '#000')
  return sharp(Buffer.from(svg), { density: 400 }).resize({ width }).png().toBuffer()
}

/** Tepi abu tipis di sekeliling Teemo, seperti --cat-rim di tema gelap, supaya siluet hitamnya terbaca. */
const rim = async (png: Buffer) => {
  const { width, height } = await sharp(png).metadata()
  const edge = await sharp(png).extractChannel('alpha').blur(1.2).linear(3, 0).toBuffer()
  const base = sharp({ create: { width, height, channels: 3, background: '#8d9fdc' } }).joinChannel(edge)
  return sharp(await base.png().toBuffer()).composite([{ input: png }]).png().toBuffer()
}

async function main() {
  const [cat, duck] = await Promise.all([mascot(createElement(CatSit, { still: true }), 128), mascot(createElement(Duck), 60)])
  const big = await sharp(raw, { raw: { width: w, height: h, channels: 3 } })
    .resize(w * CELL, h * CELL, { kernel: 'nearest' })
    .png()
    .toBuffer()
  const info = await sharp(big)
    .extract({ left: 0, top: 0, ...OG_SIZE })
    .composite([
      { input: await rim(cat), left: 92, top: 418 },
      { input: duck, left: 226, top: 486 },
    ])
    .png({ palette: true, colours: 64, dither: 0, effort: 10 })
    .toFile(`src/assets/${OG_BACKDROP}`)
  console.log(`${OG_BACKDROP}: ${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} KB`)
}
void main()
