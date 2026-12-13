'use client'

import { useEffect, useRef } from 'react'

type Props = {
  /** true saat kepala accordion ditunjuk/difokus/terbuka: laut pasang, ombak bergulung, awan dan kabut melayang. */
  active: boolean
  className?: string
}

/** Ukuran satu piksel seni, dalam px CSS. Laut digambar di kanvas kecil lalu diperbesar tanpa penghalusan. */
const PX = 4

/**
 * Palet terbatas ala pixel art, dari laut dalam ke buih. Sengaja sedikit warna; gradasi dibuat lewat dither,
 * bukan transparansi, supaya tetap terbaca sebagai piksel.
 */
const RAMP: [number, number, number][] = [
  [14, 36, 66], // 0 laut dalam
  [21, 64, 110], // 1
  [30, 101, 152], // 2 biru samudra
  [44, 145, 190], // 3 teal
  [104, 199, 226], // 4 cyan terang
  [190, 232, 246], // 5 buih tipis
  [244, 251, 255], // 6 buih
]

/** Ombak bergulung (menghadap kanan), digambar tangan per piksel. Angka = indeks RAMP, titik = kosong. */
const CURL_ROWS = [
  '.......666666',
  '.....66555555666',
  '....6554444445556',
  '...655433333334456.6',
  '..6543322222223345',
  '..543322110001234 6.6'.replace(' ', '.'),
  '.54332211000000246',
  '.4432211000000006.6',
  '4433211',
  '433221',
  '33221',
]
const CURL_W = Math.max(...CURL_ROWS.map((r) => r.length))
const CURL_H = CURL_ROWS.length
const CURL = CURL_ROWS.map((r) => [...r.padEnd(CURL_W, '.')].map((c) => (c === '.' ? -1 : Number(c))))
/** Kolom gulungan yang tubuhnya diteruskan sampai ke air; kolom paling kanan (tetesan buih) dibiarkan lepas. */
const CURL_SOLID = 17

/** Dither 2x2 (Bayer): memutuskan piksel ikut warna terang atau gelap di daerah peralihan. */
const BAYER = [0.125, 0.625, 0.875, 0.375]
const dither = (x: number, y: number) => BAYER[(y & 1) * 2 + (x & 1)]

/** Derau deterministik kecil untuk percikan, supaya tiap bingkai tidak memakai Math.random. */
const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}

type RGB = [number, number, number]
/**
 * Langit malam di atas laut: awan dan kabut sengaja bernada redup (dekat warna latar --ocean) supaya teks putih
 * dan teks abu-biru kepala accordion tetap kontras (>= 4.5:1) saat menimpa awan.
 */
const SKY: Record<'body' | 'rim' | 'mist' | 'mistHi', RGB> = {
  body: [30, 50, 84],
  rim: [46, 70, 106],
  mist: [36, 58, 92],
  mistHi: [52, 80, 118],
}

/** Awan cumulus piksel. x dan y pecahan lebar kanvas dan tinggi langit; w dan h dalam piksel seni. */
type Cloud = { x: number; y: number; w: number; h: number; speed: number; seed: number }
const CLOUDS: Cloud[] = [
  { x: 0.03, y: 0.16, w: 34, h: 10, speed: 0.9, seed: 1 },
  { x: 0.4, y: 0.04, w: 22, h: 7, speed: 1.5, seed: 2 },
  { x: 0.62, y: 0.3, w: 42, h: 12, speed: 0.7, seed: 3 },
  { x: 0.88, y: 0.08, w: 18, h: 6, speed: 1.9, seed: 4 },
]
/** Garis atas tiap kolom awan (baris pertama yang terisi), dari gabungan beberapa gundukan setengah lingkaran. */
const CLOUD_TOPS = CLOUDS.map((c) => {
  const n = 3 + Math.floor(hash(c.seed) * 3)
  const bumps = Array.from({ length: n }, (_, i) => ({ bx: c.w * (0.14 + 0.72 * hash(c.seed * 7.3 + i)), r: c.h * (0.45 + 0.55 * hash(c.seed * 3.1 + i * 1.7)) }))
  return Array.from({ length: c.w }, (_, cx) => {
    let best = 0
    for (const b of bumps) {
      const d = cx - b.bx
      if (Math.abs(d) < b.r) best = Math.max(best, Math.sqrt(b.r * b.r - d * d))
    }
    const edge = Math.min(cx, c.w - 1 - cx) * 1.3 + 1 // ujung kiri-kanan menipis
    return Math.round(c.h - Math.min(c.h, best, edge))
  })
})

/** Jari-jari pusaran air (piksel seni) saat penuh. */
const VORTEX_R = 11

/**
 * Langit dan laut piksel di kepala accordion Kabinet All Blue. Langit: awan redup berarsir titik dan pita kabut
 * di cakrawala. Pusaran air piksel mengikuti tetikus dan menyedot permukaan laut di bawahnya.
 * Laut di jalur bawah kepala. Dua lapis air (alun belakang yang gelap dan ombak
 * depan), jaring cahaya kaustik di dalam air, buih di puncak, ombak bergulung yang berjalan, dan percikan.
 * Saat diam laut surut dan tenang (satu bingkai, tanpa animasi). Saat aktif laut pasang dan bergerak; animasi
 * berhenti sendiri setelah surut kembali. Pengguna "gerak dikurangi" melihat bingkai diam sesuai keadaannya.
 */
export function PixelWaves({ active, className = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  // px/py: posisi tetikus; vx/vy: pusat pusaran yang mengejarnya; vs: kekuatan pusaran (0..1), vt: targetnya.
  const state = useRef({ level: 0, target: 0, t: 0, raf: 0, px: 0, py: 0, vx: 0, vy: 0, vs: 0, vt: 0, kick: () => {} })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const canvas: HTMLCanvasElement = el
    const ctx = canvas.getContext('2d')!
    const buf = document.createElement('canvas')
    const bctx = buf.getContext('2d')!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const s = state.current
    let W = 0
    let H = 0
    /** Tinggi laut (piksel seni): jalur bawah kepala accordion; sisanya langit. */
    let S = 0
    let img: ImageData | null = null

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = Math.max(1, Math.ceil(r.width / PX))
      H = Math.max(1, Math.ceil(r.height / PX))
      S = Math.min(H, Math.round((window.matchMedia('(min-width: 640px)').matches ? 112 : 96) / PX))
      buf.width = W
      buf.height = H
      img = bctx.createImageData(W, H)
      canvas.width = Math.round(W * PX * dpr)
      canvas.height = Math.round(H * PX * dpr)
      paint()
    }

    function paint() {
      if (!img) return
      const d = img.data
      d.fill(0)
      const { level: L, t } = s
      const oy = H - S
      const rgb = (x: number, y: number, c: RGB) => {
        if (x < 0 || y < 0 || x >= W || y >= H) return
        const o = (y * W + x) * 4
        d[o] = c[0]
        d[o + 1] = c[1]
        d[o + 2] = c[2]
        d[o + 3] = 255
      }
      const put = (x: number, y: number, i: number) => {
        if (x < 0 || y < 0 || x >= W || y >= H) return
        const o = (y * W + x) * 4
        const c = RAMP[Math.max(0, Math.min(RAMP.length - 1, i))]
        d[o] = c[0]
        d[o + 1] = c[1]
        d[o + 2] = c[2]
        d[o + 3] = 255
      }

      // Langit: awan melayang ke kanan (hanya saat aktif), bagian bawahnya diarsir titik seperti pixel art satu warna.
      for (const [n, c] of CLOUDS.entries()) {
        const tops = CLOUD_TOPS[n]
        const span = W + c.w * 2
        const x0 = Math.round((((c.x * W + t * c.speed) % span) + span) % span) - c.w
        const y0 = Math.round(oy * c.y)
        for (let cx = 0; cx < c.w; cx++) {
          for (let cy = tops[cx]; cy < c.h; cy++) {
            const x = x0 + cx
            const y = y0 + cy
            if (cy === tops[cx]) rgb(x, y, SKY.rim)
            else if (cy >= c.h * 0.8) {
              if (!(x & 1) && !(y & 1)) rgb(x, y, SKY.body)
            } else if (cy >= c.h * 0.55) {
              if (!((x + y) & 1)) rgb(x, y, SKY.body)
            } else rgb(x, y, SKY.body)
          }
        }
      }

      // Kabut: pita garis putus-putus di atas cakrawala, tiap baris bergeser dengan laju dan arah berbeda.
      const horizon = Math.round(oy + S * (0.5 - 0.18 * L)) - 2
      for (let r = 0; r < 6; r++) {
        const y = horizon - r * 2
        const len = 5 + r * 2
        const drift = t * (2 + r * 0.7) * (r % 2 ? -1 : 1)
        for (let x = 0; x < W; x++) {
          const seg = Math.floor((x + drift) / len)
          if (hash(seg * 1.31 + r * 17.7) > 0.42 + r * 0.08) rgb(x, y, r < 2 ? SKY.mistHi : SKY.mist)
        }
      }

      // Pusaran menyedot permukaan laut di bawahnya.
      const sink = (x: number) => (s.vs > 0.02 && s.vy > oy - 4 ? s.vs * 3.5 * Math.exp(-((x - s.vx) ** 2) / 70) : 0)

      // Laut (termasuk gulungan ombak) tidak boleh naik melewati jalurnya, supaya tidak menimpa teks kepala.
      const seaPut = (x: number, y: number, i: number) => {
        if (y >= oy) put(x, y, i)
      }
      // Ombak depan: periodik dengan muka curam (ombak berjalan ke kanan), puncak bergeser seiring waktu.
      const period = 72
      const shift = t * 9
      const amp = 1.5 + 5.5 * L
      const frontBase = oy + S * (0.8 - 0.2 * L)
      // Tiap ombak punya tinggi sendiri, supaya deretan ombak tidak seragam.
      const ampOf = (k: number) => amp * (0.55 + 0.6 * hash(k + 0.37))
      const front = (x: number) => {
        const u = x - shift
        const k = Math.floor(u / period)
        const p = (u - k * period) / period // 0..1
        const swell = p < 0.78 ? Math.pow(p / 0.78, 2.2) : Math.pow((1 - p) / 0.22, 1.4) // naik landai, jatuh curam
        return frontBase - ampOf(k) * swell + 0.8 * Math.sin(x * 0.21 + t * 1.7) + sink(x)
      }
      const back = (x: number) => oy + S * (0.5 - 0.18 * L) + sink(x) * 0.6 + 1.6 * Math.sin(x * 0.07 + t * 0.55) + 1.1 * Math.sin(x * 0.17 - t * 0.8)

      for (let x = 0; x < W; x++) {
        const fb = back(x)
        const ff = front(x)
        const backTop = Math.round(fb)
        const frontTop = Math.round(ff)
        for (let y = Math.max(0, backTop); y < H; y++) {
          if (y < frontTop) {
            // Alun belakang: lebih gelap, garis puncak terang bertitik.
            const edge = y === backTop
            seaPut(x, y, edge ? (dither(x, y) < 0.5 ? 3 : 2) : y - backTop < 2 ? 2 : 1)
            continue
          }
          const depth = y - frontTop
          // Gradasi kedalaman ombak depan, dengan dither di batas pita.
          let i = depth === 0 ? 5 : depth === 1 ? 4 : depth < 4 ? 3 : depth < 7 ? 2 : 1
          if (depth > 1 && dither(x, y) > 0.72 - depth * 0.04) i = Math.max(1, i - 1)
          // Jaring kaustik: garis tempat jumlah tiga gelombang mendekati nol, tampil sebagai cahaya.
          if (depth > 1) {
            const c = Math.sin(x * 0.42 + t * 1.3) + Math.sin(y * 0.95 - x * 0.16 + t * 0.9) + Math.sin((x + y) * 0.23 - t * 1.1)
            if (Math.abs(c) < 0.32 + 0.18 * L) i = Math.min(5, i + 2)
            else if (Math.abs(c) < 0.55 && dither(x, y) > 0.5) i = Math.min(5, i + 1)
          }
          seaPut(x, y, i)
        }
        // Buih di puncak: makin tinggi ombaknya makin putih.
        if (frontBase - ff > amp * 0.5) seaPut(x, frontTop, dither(x, frontTop) > 0.3 ? 6 : 5)
      }

      // Ombak bergulung dan percikan di tiap puncak, hanya saat laut cukup pasang.
      if (L > 0.35) {
        const first = Math.floor((0 - shift) / period) - 1
        for (let k = first; k * period + shift < W + period; k++) {
          if (hash(k + 0.91) < 0.3) continue // sebagian ombak hanya mengalun, tidak pecah
          const peakX = Math.round(k * period + shift + period * 0.78)
          const top = Math.round(front(peakX))
          const x0 = peakX - 9
          const y0 = top - CURL_H + 3
          // Gulungan muncul bertahap: sebagian baris bawah dulu, lalu utuh.
          const rows = Math.round(CURL_H * Math.min(1, (L - 0.35) / 0.45))
          for (let rx = 0; rx < CURL_W; rx++) {
            let lowest = -1
            for (let ry = CURL_H - rows; ry < CURL_H; ry++) {
              const v = CURL[ry][rx]
              if (v >= 0) {
                seaPut(x0 + rx, y0 + ry, v)
                lowest = ry
              }
            }
            // Muka ombak: sambungkan gulungan ke air di bawahnya agar tidak melayang.
            if (lowest >= 0 && rx < CURL_SOLID) {
              const water = Math.round(front(x0 + rx))
              for (let y = y0 + lowest + 1; y < water; y++) {
                const below = y - (y0 + lowest)
                // Kiri: muka ombak terang; kanan (bawah tabung): bayangan gelap.
                const face = rx < 5 ? (below < 3 ? 3 : 2) : below < 2 ? 1 : 0
                seaPut(x0 + rx, y, face + (dither(x0 + rx, y) > 0.8 ? 1 : 0))
              }
            }
          }
          // Percikan: beberapa piksel buih yang berkedip di depan gulungan.
          const tick = Math.floor(t * 6)
          for (let n = 0; n < 4; n++) {
            const h = hash(k * 13.7 + n * 3.1 + tick)
            if (h > 0.55) seaPut(peakX + 2 + Math.round(h * 6), top - CURL_H + 1 + Math.round(hash(n + k + tick * 0.5) * 4), h > 0.8 ? 6 : 5)
          }
        }
      }

      // Pusaran air mengikuti tetikus: dilihat agak dari atas (elips), lengan spiral berputar, inti gelap, buih di tepi.
      if (s.vs > 0.02) {
        const R = VORTEX_R * s.vs
        const cx = s.vx
        const cy = s.vy
        for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
          for (let x = Math.floor(cx - R * 1.6); x <= Math.ceil(cx + R * 1.6); x++) {
            const ex = (x - cx) / 1.5
            const ey = y - cy
            const r = Math.hypot(ex, ey)
            const k = r / R
            const a = Math.atan2(ey, ex)
            if (k > 1.6) continue
            if (k > 1) {
              // Riak cincin di luar pusaran.
              if (Math.sin(r * 1.2 - t * 5) > 0.9 && dither(x, y) > 0.4) put(x, y, 3)
              continue
            }
            if (k > 0.82 && dither(x, y) < (k - 0.82) * 5) continue // tepi bergerigi
            const arm = Math.cos(3 * (a + k * 4.2 - t * 4.5))
            let i = k < 0.2 ? 0 : k < 0.42 ? 1 : k < 0.66 ? 2 : 3
            if (arm > 0.55 - k * 0.3) i += k > 0.6 ? 3 : 2
            put(x, y, Math.min(6, i))
          }
        }
        // Cipratan buih yang mengorbit.
        for (let n = 0; n < 5; n++) {
          const a = t * 3 + n * 1.26
          put(Math.round(cx + Math.cos(a) * R * 1.65), Math.round(cy + Math.sin(a) * R * 1.05), n % 2 ? 6 : 5)
        }
      }

      bctx.putImageData(img, 0, 0)
      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(buf, 0, 0, canvas.width, canvas.height)
    }

    const loop = () => {
      s.level += (s.target - s.level) * 0.06
      s.vs += (s.vt - s.vs) * 0.12
      s.vx += (s.px - s.vx) * 0.18
      s.vy += (s.py - s.vy) * 0.18
      s.t += 1 / 60
      paint()
      if (s.target > 0 || Math.abs(s.target - s.level) > 0.004 || s.vt > 0 || s.vs > 0.01) s.raf = requestAnimationFrame(loop)
      else {
        s.level = s.target
        s.raf = 0
        paint()
      }
    }

    s.kick = () => {
      if (reduced) {
        s.level = s.target
        paint()
      } else if (!s.raf) s.raf = requestAnimationFrame(loop)
    }

    // Pusaran hanya untuk tetikus (bukan sentuhan) dan tidak untuk pengguna "gerak dikurangi".
    const host = canvas.parentElement
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || reduced) return
      const r = canvas.getBoundingClientRect()
      s.px = (e.clientX - r.left) / PX
      s.py = (e.clientY - r.top) / PX
      if (s.vs < 0.05) {
        s.vx = s.px
        s.vy = s.py
      }
      s.vt = 1
      s.kick()
    }
    const leave = () => {
      s.vt = 0
      s.kick()
    }
    host?.addEventListener('pointermove', move)
    host?.addEventListener('pointerleave', leave)

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    return () => {
      host?.removeEventListener('pointermove', move)
      host?.removeEventListener('pointerleave', leave)
      ro.disconnect()
      cancelAnimationFrame(s.raf)
      s.raf = 0
    }
  }, [])

  useEffect(() => {
    state.current.target = active ? 1 : 0
    state.current.kick()
  }, [active])

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none block [image-rendering:pixelated] ${className}`} />
}
