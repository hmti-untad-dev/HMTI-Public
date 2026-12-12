import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'

/**
 * Kartu pratinjau tautan (Open Graph / Twitter) 1200x630. Meniru hero situs: jargon "We Make A Better Future"
 * dari piksel di tengah (kata kecil berpiksel kosong abu, kata utama terisi, kata terakhir biru, nomor baris ala
 * editor), diapit dua rel foto kegiatan asli yang di-dither seperti kolase hero (src/assets/og/, dibuat oleh
 * scripts/gen-og-photos.py) dan stiker logo. Warna mengikuti tema gelap situs (tokens.css) agar menonjol di
 * aplikasi chat. Teks jargon digambar tanpa berkas font (piksel = div).
 */
export const OG_SIZE = { width: 1200, height: 630 }
export const OG_ALT = 'HMTI UNTAD, Kabinet All Blue 2026: We Make A Better Future'

const C = {
  bg: '#121212',
  panel: '#181a20',
  line: '#2e2e2e',
  ink: '#eceef7',
  muted: '#8b8f9c',
  dim: '#4a4e5a',
  link: '#b4d6fe',
  brand: '#5253ad',
}

// Glyph 5x7 untuk huruf yang dipakai jargon.
const G: Record<string, string[]> = {
  W: ['1...1', '1...1', '1...1', '1.1.1', '1.1.1', '11.11', '1...1'],
  M: ['1...1', '11.11', '1.1.1', '1.1.1', '1...1', '1...1', '1...1'],
  A: ['.111.', '1...1', '1...1', '11111', '1...1', '1...1', '1...1'],
  B: ['1111.', '1...1', '1...1', '1111.', '1...1', '1...1', '1111.'],
  F: ['11111', '1....', '1....', '1111.', '1....', '1....', '1....'],
  e: ['.....', '.....', '.111.', '1...1', '11111', '1....', '.111.'],
  a: ['.....', '.....', '.111.', '....1', '.1111', '1...1', '.1111'],
  k: ['1....', '1....', '1..1.', '1.1..', '11...', '1.1..', '1..1.'],
  t: ['.1...', '.1...', '1111.', '.1...', '.1...', '.1..1', '..11.'],
  r: ['.....', '.....', '1.11.', '11..1', '1....', '1....', '1....'],
  u: ['.....', '.....', '1...1', '1...1', '1...1', '1..11', '.11.1'],
}

type Tone = 'dim' | 'ink' | 'link'
const LINES: { text: string; tone: Tone }[][] = [
  [
    { text: 'We', tone: 'dim' },
    { text: 'Make', tone: 'ink' },
  ],
  [
    { text: 'A', tone: 'dim' },
    { text: 'Better', tone: 'ink' },
  ],
  [{ text: 'Future', tone: 'link' }],
]

const CELL = 12
const ROW_H = 7 * CELL
const ROW_GAP = 24

function PixelLine({ words }: { words: { text: string; tone: Tone }[] }) {
  const cells: { x: number; y: number; tone: Tone }[] = []
  let col = 0
  words.forEach((w, wi) => {
    if (wi > 0) col += 3
    for (const ch of w.text) {
      const g = G[ch]
      g.forEach((row, y) => [...row].forEach((v, x) => v === '1' && cells.push({ x: col + x, y, tone: w.tone })))
      col += 6
    }
  })
  const width = (col - 1) * CELL
  return (
    <div style={{ display: 'flex', position: 'relative', width, height: ROW_H }}>
      {cells.map((c, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: c.x * CELL,
            top: c.y * CELL,
            width: CELL - 2,
            height: CELL - 2,
            background: c.tone === 'dim' ? 'transparent' : c.tone === 'ink' ? C.ink : C.link,
            border: c.tone === 'dim' ? `2px solid ${C.dim}` : 'none',
          }}
        />
      ))}
      {/* Kursor ketik setelah kata terakhir. */}
      {words[words.length - 1].tone === 'link' && (
        <div style={{ position: 'absolute', left: width + CELL * 1.5, top: 0, width: CELL * 2, height: ROW_H, background: C.brand }} />
      )}
    </div>
  )
}

// Posisi foto di rel kiri dan kanan (px dari tepi kartu), meniru kolase hero yang meluber keluar tepi.
const RAIL: { left?: number; right?: number; top: number; size: number; rot: number }[] = [
  { left: -34, top: 26, size: 196, rot: -5 },
  { left: 92, top: 214, size: 178, rot: 4 },
  { left: -20, top: 392, size: 190, rot: -3 },
  { right: -30, top: 18, size: 186, rot: 5 },
  { right: 96, top: 206, size: 182, rot: -4 },
  { right: -26, top: 398, size: 196, rot: 3 },
]

function Photo({ src, slot }: { src: string; slot: (typeof RAIL)[number] }) {
  return (
    <div
      style={{
        position: 'absolute',
        // Satori menolak nilai undefined di style: isi hanya sisi yang dipakai.
        ...(slot.left !== undefined ? { left: slot.left } : { right: slot.right }),
        top: slot.top,
        display: 'flex',
        padding: 6,
        background: C.panel,
        border: `2px solid ${C.line}`,
        transform: `rotate(${slot.rot}deg)`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} width={slot.size} height={slot.size} alt="" />
    </div>
  )
}

export async function renderOgCard() {
  const dir = join(process.cwd(), 'src/assets')
  const toData = async (file: string) => `data:image/png;base64,${(await readFile(join(dir, file))).toString('base64')}`
  const [logo, ...photos] = await Promise.all(['og-logo.png', ...RAIL.map((_, i) => `og/foto-${i + 1}.png`)].map(toData))

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: C.bg, color: C.ink, position: 'relative', overflow: 'hidden' }}>
        {RAIL.map((slot, i) => (
          <Photo key={i} src={photos[i]} slot={slot} />
        ))}

        {/* Stiker logo di rel kiri, seperti stiker di hero. */}
        <div
          style={{
            position: 'absolute',
            left: 196,
            top: 150,
            display: 'flex',
            padding: 6,
            background: C.ink,
            borderRadius: 999,
            transform: 'rotate(-8deg)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={84} height={84} alt="" style={{ borderRadius: 999 }} />
        </div>

        {/* Garis aksen tipis di tepi atas. */}
        <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: 6, background: C.brand }} />

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 18, letterSpacing: 3, color: C.muted, textTransform: 'uppercase' }}>
            <span style={{ color: C.link }}>HMTI UNTAD</span>
            <span style={{ margin: '0 12px', color: C.dim }}>·</span>
            <span>Kabinet All Blue</span>
            <span style={{ margin: '0 12px', color: C.dim }}>·</span>
            <span>Periode 2026</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: ROW_GAP, marginTop: 34, marginLeft: -40 }}>
            {LINES.map((words, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ display: 'flex', width: 46, fontSize: 18, color: C.dim }}>{String(i + 1).padStart(2, '0')}</div>
                <PixelLine words={words} />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 40 }}>
            <div style={{ fontSize: 26, color: C.ink }}>Himpunan Mahasiswa Teknik Informatika</div>
            <div style={{ fontSize: 20, color: C.muted, marginTop: 4 }}>Universitas Tadulako, Palu</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE },
  )
}
