import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'

import { OG_BACKDROP, OG_SIZE } from './og-layout'

/**
 * Kartu pratinjau tautan (Open Graph / Twitter) 1200x630: jargon "We Make A Better Future" dari piksel di langit malam
 * Teluk Palu, pemandangan yang sama dengan footer situs, dengan Teemo dan bebeknya di atas Batu Gajah. Latarnya gambar
 * jadi (src/assets/og-teluk-palu.png, dibuat scripts/gen-og-palu.ts). Isi pentingnya di tengah, karena sebagian aplikasi
 * chat memotong kartu menjadi persegi. Teks jargon digambar tanpa berkas font (piksel = div).
 */
export { OG_SIZE }
export const OG_ALT = 'HMTI UNTAD: We Make A Better Future. Teluk Palu di malam hari dilihat dari Batu Gajah, Kampung Nelayan'

const C = { bg: '#121212', ink: '#eceef7', soft: '#8d9fdc', link: '#b4d6fe', brand: '#5253ad' }

// Glyph 5x7 untuk huruf yang dipakai kartu.
const G: Record<string, string[]> = {
  W: ['1...1', '1...1', '1...1', '1.1.1', '1.1.1', '11.11', '1...1'],
  M: ['1...1', '11.11', '1.1.1', '1.1.1', '1...1', '1...1', '1...1'],
  A: ['.111.', '1...1', '1...1', '11111', '1...1', '1...1', '1...1'],
  B: ['1111.', '1...1', '1...1', '1111.', '1...1', '1...1', '1111.'],
  F: ['11111', '1....', '1....', '1111.', '1....', '1....', '1....'],
  D: ['1111.', '1...1', '1...1', '1...1', '1...1', '1...1', '1111.'],
  e: ['.....', '.....', '.111.', '1...1', '11111', '1....', '.111.'],
  a: ['.....', '.....', '.111.', '....1', '.1111', '1...1', '.1111'],
  k: ['1....', '1....', '1..1.', '1.1..', '11...', '1.1..', '1..1.'],
  t: ['.1...', '.1...', '1111.', '.1...', '.1...', '.1..1', '..11.'],
  r: ['.....', '.....', '1.11.', '11..1', '1....', '1....', '1....'],
  i: ['..1..', '.....', '.11..', '..1..', '..1..', '..1..', '.111.'],
  s: ['.....', '.....', '.1111', '1....', '.111.', '....1', '1111.'],
  u: ['.....', '.....', '1...1', '1...1', '1...1', '1..11', '.11.1'],
}

type Tone = 'soft' | 'ink' | 'link'
type Line = { text: string; tone: Tone }[]
const LINES: Line[] = [
  [
    { text: 'We', tone: 'soft' },
    { text: 'Make', tone: 'ink' },
    { text: 'A', tone: 'soft' },
  ],
  [
    { text: 'Better', tone: 'ink' },
    { text: 'Future', tone: 'link' },
  ],
]

const CELL = 11
const ROW_H = 7 * CELL

function PixelLine({ words }: { words: Line }) {
  const cells: { x: number; y: number; tone: Tone }[] = []
  let col = 0
  words.forEach((w, wi) => {
    if (wi > 0) col += 3
    for (const ch of w.text) {
      G[ch].forEach((row, y) => [...row].forEach((v, x) => v === '1' && cells.push({ x: col + x, y, tone: w.tone })))
      col += 6
    }
  })
  return (
    <div style={{ display: 'flex', position: 'relative', width: (col - 1) * CELL, height: ROW_H }}>
      {cells.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: c.x * CELL, top: c.y * CELL, width: CELL - 1, height: CELL - 1, background: C[c.tone] }} />
      ))}
    </div>
  )
}

/** Kartu halaman form pengurus terdahulu (/pengurus-lama). */
export const OG_PENGURUS = {
  lines: [
    [
      { text: 'Dari', tone: 'soft' },
      { text: 'Masa', tone: 'ink' },
    ],
    [
      { text: 'ke', tone: 'soft' },
      { text: 'Masa', tone: 'link' },
    ],
  ] satisfies Line[],
  caption: 'Untuk pengurus HMTI terdahulu: kirim nama dan fotomu',
}

export async function renderOgCard({ lines, caption }: { lines: Line[]; caption: string } = { lines: LINES, caption: 'Himpunan Mahasiswa Teknik Informatika, Universitas Tadulako' }) {
  const toData = async (file: string) => `data:image/png;base64,${(await readFile(join(process.cwd(), 'src/assets', file))).toString('base64')}`
  const [logo, backdrop] = await Promise.all(['og-logo.png', OG_BACKDROP].map(toData))

  return new ImageResponse(
    (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', height: '100%', background: C.bg, color: C.ink, position: 'relative' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={backdrop} width={OG_SIZE.width} height={OG_SIZE.height} alt="" style={{ position: 'absolute', left: 0, top: 0 }} />

        <div style={{ display: 'flex', alignItems: 'center', marginTop: 40 }}>
          <div style={{ display: 'flex', padding: 4, background: C.ink, borderRadius: 999 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} width={64} height={64} alt="" style={{ borderRadius: 999 }} />
          </div>
          <div style={{ fontSize: 36, marginLeft: 18 }}>HMTI UNTAD</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, marginTop: 24 }}>
          {lines.map((words, i) => (
            <PixelLine key={i} words={words} />
          ))}
        </div>

        <div style={{ fontSize: 28, marginTop: 24 }}>{caption}</div>
      </div>
    ),
    { ...OG_SIZE },
  )
}
