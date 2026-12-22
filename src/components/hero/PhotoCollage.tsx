'use client'

import { type CSSProperties, useEffect, useRef } from 'react'
import type { HeroPhoto } from '@/lib/data'
import type { PixelIconName } from '@/content/pixel-icons'
import { PixelIcon } from '@/components/ui/PixelIcon'
import { useMagnetDrag } from './useMagnetDrag'

/** Resolusi dither (sisi panjang, piksel). Kecil supaya butirnya terlihat dan murah dihitung. */
const RES = 112
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

type Dither = { ctx: CanvasRenderingContext2D; img: ImageData; dark: boolean[]; order: Float32Array }

function hexToRgb(color: string): [number, number, number] {
  const c = document.createElement('canvas').getContext('2d')
  if (!c) return [180, 214, 254]
  c.fillStyle = color
  const v = c.fillStyle
  if (v.startsWith('#')) return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)]
  const m = v.match(/\d+/g)
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [180, 214, 254]
}

/** Dither Bayer 4x4 dua warna (warna tautan di atas latar hero), mengikuti tema aktif. */
function paint(canvas: HTMLCanvasElement, source: HTMLImageElement): Dither | null {
  const w = RES
  const h = RES
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  // object-fit: cover ke persegi
  const s = Math.min(source.naturalWidth, source.naturalHeight)
  ctx.drawImage(source, (source.naturalWidth - s) / 2, (source.naturalHeight - s) / 2, s, s, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h)
  const css = getComputedStyle(document.documentElement)
  const fg = hexToRgb(css.getPropertyValue('--link').trim() || '#b4d6fe')
  const bg = hexToRgb(css.getPropertyValue('--bg-alt').trim() || '#161616')
  const lightTheme = document.documentElement.dataset.theme !== 'dark'
  const dark: boolean[] = []
  const order = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      let lum = (0.299 * data.data[i] + 0.587 * data.data[i + 1] + 0.114 * data.data[i + 2]) / 255
      lum = Math.min(1, Math.max(0, (lum - 0.5) * 1.35 + 0.5)) // sedikit kontras
      const t = BAYER[(y % 4) * 4 + (x % 4)]
      // Tema gelap: bagian terang jadi titik biru. Tema terang: bagian gelap jadi titik biru tua.
      const on = lightTheme ? lum < t : lum > t
      const c = on ? fg : bg
      data.data[i] = c[0]
      data.data[i + 1] = c[1]
      data.data[i + 2] = c[2]
      data.data[i + 3] = 255
      dark.push(on)
      order[y * w + x] = (BAYER[((y >> 1) % 4) * 4 + ((x >> 1) % 4)] + Math.random() * 0.35) / 1.35
    }
  }
  ctx.putImageData(data, 0, 0)
  return { ctx, img: data, dark, order }
}

/** Pasang dither + peluruhan piksel saat hover/fokus pada semua [data-card] di dalam root. */
function useDither(root: React.RefObject<HTMLElement | null>, key: unknown) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const cards = [...el.querySelectorAll<HTMLElement>('[data-card]')]
    const states = cards.map(() => ({ d: null as Dither | null, t: 0, target: 0, raf: 0 }))

    const draw = (k: number) => {
      const st = states[k]
      if (!st.d) return
      const { ctx, img, order } = st.d
      const out = new ImageData(new Uint8ClampedArray(img.data), img.width, img.height)
      for (let p = 0; p < order.length; p++) if (order[p] < st.t) out.data[p * 4 + 3] = 0
      ctx.putImageData(out, 0, 0)
    }
    const animate = (k: number) => {
      const st = states[k]
      cancelAnimationFrame(st.raf)
      if (reduce) {
        st.t = st.target
        draw(k)
        return
      }
      const from = st.t
      const start = performance.now()
      const dur = 420
      const step = (now: number) => {
        const x = Math.min(1, (now - start) / dur)
        const e = 1 - Math.pow(1 - x, 3)
        st.t = from + (st.target - from) * e
        draw(k)
        if (x < 1) st.raf = requestAnimationFrame(step)
      }
      st.raf = requestAnimationFrame(step)
    }

    const build = () =>
      cards.forEach((card, k) => {
        const img = card.querySelector('img')
        const canvas = card.querySelector('canvas')
        if (!img || !canvas) return
        const go = () => {
          states[k].d = paint(canvas, img)
          draw(k)
          card.dataset.ready = 'true'
        }
        if (img.complete && img.naturalWidth) go()
        else img.addEventListener('load', go, { once: true })
      })
    build()

    const handlers = cards.map((card, k) => {
      const on = () => {
        states[k].target = 1.4
        animate(k)
      }
      const off = () => {
        states[k].target = 0
        animate(k)
      }
      card.addEventListener('pointerenter', on)
      card.addEventListener('pointerleave', off)
      card.addEventListener('focusin', on)
      card.addEventListener('focusout', off)
      return () => {
        card.removeEventListener('pointerenter', on)
        card.removeEventListener('pointerleave', off)
        card.removeEventListener('focusin', on)
        card.removeEventListener('focusout', off)
      }
    })

    const mo = new MutationObserver(build)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      mo.disconnect()
      handlers.forEach((h) => h())
      states.forEach((s) => cancelAnimationFrame(s.raf))
    }
  }, [root, key])
}

type Slot = { top: number; x: number; w: number; rot: number }
/**
 * Rel kiri 4 foto, rel kanan 5 foto: persen tinggi rel (top), geser horizontal (x, % lebar rel), lebar (w, % lebar rel),
 * miring. Lebar juga dibatasi oleh tinggi rel (CAP, satuan cqh) supaya foto terbawah tidak terpotong bagian berikutnya
 * di layar yang lebar tapi pendek.
 */
const LEFT: Slot[] = [
  { top: 0, x: -16, w: 90, rot: -6 },
  { top: 22, x: 6, w: 84, rot: 4 },
  { top: 43, x: -20, w: 92, rot: -3 },
  { top: 63, x: 2, w: 88, rot: 5 },
]
// Kanan: zig-zag dan menjorok ke tepi kanan layar, cermin rel kiri, supaya lima foto tidak menumpuk di satu kolom.
const RIGHT: Slot[] = [
  { top: -1, x: 34, w: 84, rot: 5 },
  { top: 15, x: 2, w: 86, rot: -4 },
  { top: 32, x: 38, w: 80, rot: 3 },
  { top: 48, x: 4, w: 88, rot: -5 },
  { top: 65, x: 36, w: 84, rot: 4 },
]
const CAP = { l: 33, r: 31 }

type Sticker = { kind: 'icon'; name: PixelIconName; top: number; x: number; rot: number } | { kind: 'logo' | 'text'; top: number; x: number; rot: number }

const LEFT_STICKERS: Sticker[] = [
  { kind: 'logo', top: 17, x: 62, rot: -10 },
  { kind: 'icon', name: 'code', top: 44, x: 70, rot: 8 },
  { kind: 'icon', name: 'heart', top: 66, x: -2, rot: -12 },
  { kind: 'icon', name: 'coffee', top: 90, x: 64, rot: 6 },
]
const RIGHT_STICKERS: Sticker[] = [
  { kind: 'text', top: 12, x: 8, rot: -8 },
  { kind: 'icon', name: 'trophy', top: 30, x: 4, rot: 10 },
  { kind: 'icon', name: 'graduation', top: 49, x: 76, rot: -8 },
  { kind: 'icon', name: 'arcade', top: 64, x: 6, rot: 6 },
  { kind: 'icon', name: 'chip', top: 90, x: 58, rot: -6 },
]

function Card({ p, i, style, className = '' }: { p: HeroPhoto; i: number; style: CSSProperties; className?: string }) {
  return (
    <figure data-card data-drag className={`collage-card ${className}`} style={{ ...style, '--i': i } as CSSProperties}>
      <span className="collage-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.src} alt={p.alt} loading="lazy" decoding="async" draggable={false} />
        <canvas aria-hidden="true" />
      </span>
      <figcaption className="collage-cap">
        <span className="font-semibold">{p.program}</span>
        {p.caption && <span className="text-ink-muted"> · {p.caption}</span>}
      </figcaption>
    </figure>
  )
}

function StickerView({ s, label, i }: { s: Sticker; label: string; i: number }) {
  const style = { top: `${s.top}%`, left: `${s.x}%`, '--rot': `${s.rot}deg`, '--i': i } as CSSProperties
  const cls = `sticker${s.kind === 'logo' ? ' sticker-logo' : s.kind === 'text' ? ' sticker-text' : ''}`
  return (
    <span data-drag className={cls} style={style} aria-hidden="true">
      {s.kind === 'logo' ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/brand/hmti-logo-192.webp" alt="" width={64} height={64} draggable={false} />
      ) : s.kind === 'text' ? (
        label
      ) : s.kind === 'icon' ? (
        <PixelIcon name={s.name} className="size-9" />
      ) : null}
    </span>
  )
}

/**
 * Rel foto kiri-kanan ala papan tempel: 4 foto kegiatan di kiri, 5 di kanan, miring saling tumpuk dan
 * terpotong tepi layar, ditemani stiker (logo, nama kabinet, ikon piksel) (hiasan, tidak menaut ke halaman lain).
 * Foto dan stiker bisa digeser dan melenting kembali ke tempatnya (useMagnetDrag). Stiker selalu di atas foto. Foto tampil sebagai dither
 * dua warna; diarahkan/difokus, pikselnya luruh memperlihatkan foto berwarna dan nama kegiatannya.
 * Hanya tampil di layar lebar (lg ke atas); di layar kecil dipakai PhotoStrip.
 */
export function PhotoRails({ photos, label }: { photos: HeroPhoto[]; label: string }) {
  const root = useRef<HTMLDivElement>(null)
  useDither(root, photos)
  useMagnetDrag(root, photos, '.collage-rails')
  if (!photos.length) return null
  const left = photos.slice(0, 4)
  const right = photos.slice(4, 9)
  const rail = (list: HeroPhoto[], slots: Slot[], stickers: Sticker[], side: 'l' | 'r', offset: number) => (
    <div className={`collage-rail collage-rail-${side}`}>
      {list.map((p, i) => {
        const s = slots[i]
        return <Card key={p.id} p={p} i={i + offset} style={{ top: `${s.top}%`, left: `${s.x}%`, width: `min(${s.w}%, ${CAP[side]}cqh)`, '--rot': `${s.rot}deg` } as CSSProperties} />
      })}
      {stickers.map((s, i) => (
        <StickerView key={i} s={s} label={label} i={i + offset + 2} />
      ))}
    </div>
  )
  return (
    <div ref={root} className="collage-rails" role="group" aria-label="Foto kegiatan HMTI UNTAD">
      {rail(left, LEFT, LEFT_STICKERS, 'l', 0)}
      {right.length > 0 && rail(right, RIGHT, RIGHT_STICKERS, 'r', 1)}
    </div>
  )
}

/** Versi layar kecil: satu deret 5 foto miring di bawah tombol, dengan dua stiker. */
export function PhotoStrip({ photos, label }: { photos: HeroPhoto[]; label: string }) {
  const root = useRef<HTMLDivElement>(null)
  useDither(root, photos)
  useMagnetDrag(root, photos, '.collage-rails')
  if (!photos.length) return null
  const rots = [-6, 4, -3, 5, -4, 3, -5, 4, -3]
  return (
    <div ref={root} className="collage-strip" role="group" aria-label="Foto kegiatan HMTI UNTAD">
      {photos.slice(0, 9).map((p, i) => (
        <Card key={p.id} p={p} i={i} style={{ '--rot': `${rots[i]}deg` } as CSSProperties} />
      ))}
      <StickerView s={{ kind: 'logo', top: -14, x: 4, rot: -10 }} label={label} i={2} />
      <StickerView s={{ kind: 'text', top: 80, x: 46, rot: 6 }} label={label} i={4} />
    </div>
  )
}
