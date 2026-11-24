'use client'

import { useEffect, useRef } from 'react'

type Props = {
  /** true saat kepala accordion ditunjuk/difokus/terbuka: nebula hanyut, bintang berkelip, bintang jatuh melesat. */
  active: boolean
  className?: string
}

/** Ukuran satu piksel seni (px CSS). Langit digambar di kanvas kecil lalu diperbesar tanpa penghalusan. */
const PX = 4

type RGB = [number, number, number]
const rgb = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]

/** Latar angkasa, dari paling gelap. */
const SPACE = ['#0a0918', '#110e26'].map(rgb)
/**
 * Nebula: tiga keluarga warna bertingkat (biru, ungu, merah muda), masing-masing 4 tingkat dari tipis ke pekat.
 * Tiap piksel memilih satu warna dari tingkat ini (tanpa campuran), peralihan dibuat dengan dither.
 */
const NEBULA: RGB[][] = [
  ['#16204f', '#1f3a8a', '#2f63c9', '#5aa2f0'].map(rgb), // biru
  ['#231552', '#3b2190', '#6634c4', '#9a5ce6'].map(rgb), // ungu
  ['#3a1450', '#7a2382', '#c23aa8', '#ff6fc4'].map(rgb), // merah muda
]
/** Warna titik bintang. */
const DOTS = ['#ffffff', '#fff3b0', '#ff9ad5', '#8fe3ff', '#c7b3ff'].map(rgb)
/**
 * Bintang jatuh: satu warna per bintang (diambil dari lambang New Era), masing-masing punya versi terang dan gelap
 * untuk tekstur ekor. Tidak ada peralihan ke warna lain.
 */
const COMETS: [RGB, RGB, RGB][] = [
  ['#ff3d5a', '#ff8a9c', '#b3213a'],
  ['#ff7a45', '#ffb08f', '#c24d1f'],
  ['#ffd21f', '#fff08a', '#c79a00'],
  ['#86ee4f', '#c6ff9e', '#4ba62a'],
  ['#4cc9f5', '#a9ecff', '#1f8fc2'],
  ['#9b86ff', '#cfc4ff', '#6650d6'],
].map((c) => c.map(rgb) as [RGB, RGB, RGB])

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const bayer = (x: number, y: number) => BAYER4[(y & 3) * 4 + (x & 3)]

/** Acak berbenih (mulberry32): langit yang sama tiap kali dimuat. */
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Derau nilai 2D halus untuk awan nebula. */
function makeNoise(seed: number) {
  const r = rng(seed)
  const N = 256
  const perm = new Uint8Array(N * 2)
  const vals = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    perm[i] = i
    vals[i] = r()
  }
  for (let i = N - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[perm[i], perm[j]] = [perm[j], perm[i]]
  }
  for (let i = 0; i < N; i++) perm[N + i] = perm[i]
  const v = (x: number, y: number) => vals[perm[(x & 255) + perm[y & 255]]]
  const sm = (t: number) => t * t * (3 - 2 * t)
  const n2 = (x: number, y: number) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const fx = sm(x - xi)
    const fy = sm(y - yi)
    const a = v(xi, yi) + (v(xi + 1, yi) - v(xi, yi)) * fx
    const b = v(xi, yi + 1) + (v(xi + 1, yi + 1) - v(xi, yi + 1)) * fx
    return a + (b - a) * fy
  }
  return (x: number, y: number) => n2(x, y) * 0.55 + n2(x * 2.1 + 17, y * 2.1 + 9) * 0.3 + n2(x * 4.3 + 41, y * 4.3 + 3) * 0.15
}

type Dot = { x: number; y: number; c: number; phase: number; big: boolean }
type Sparkle = { x: number; y: number; c: number; arm: number; phase: number }
type Planet = { x: number; y: number; r: number; body: RGB; light: RGB; dark: RGB; ring: boolean }
type Comet = { x: number; y: number; vx: number; vy: number; c: number; trail: { x: number; y: number }[] }

/**
 * Langit Kabinet New Era di kepala accordion, gaya pixel art: angkasa gelap, awan nebula biru-ungu-merah muda
 * berdither, titik bintang berwarna, bintang bersinar dengan sinar silang panjang, dua planet (satu bercincin),
 * dan bintang jatuh satu warna dengan ekor seperti awan. Nebula dibuat menipis di sisi kiri agar judul terbaca.
 * Diam: satu bingkai. Aktif: nebula hanyut, bintang berkelip, bintang jatuh muncul; melambat lalu berhenti saat
 * ditinggalkan. "Gerak dikurangi" = bingkai diam.
 */
export function PixelSpace({ active, className = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const state = useRef({ speed: 0, target: 0, raf: 0, kick: () => {} })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const canvas: HTMLCanvasElement = el
    const ctx = canvas.getContext('2d')!
    const buf = document.createElement('canvas')
    const bctx = buf.getContext('2d')!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const noise = makeNoise(2025)
    const hueNoise = makeNoise(77)
    const s = state.current
    let W = 0
    let H = 0
    let img: ImageData | null = null
    let t = 0
    let dots: Dot[] = []
    let sparkles: Sparkle[] = []
    let planets: Planet[] = []
    let comets: Comet[] = []
    let rand = rng(1)
    let spawnIn = 0
    let cometIx = 0
    let moveAcc = 0 // sisa langkah bintang jatuh saat waktu diperlambat

    function populate() {
      rand = rng(2025)
      // Titik bintang lebih jarang di belakang judul (sekitar 12–60% lebar) supaya tulisan tetap bersih.
      dots = Array.from({ length: Math.round((W * H) / 55) }, () => ({
        x: Math.floor(rand() * W),
        y: Math.floor(rand() * H),
        c: Math.floor(rand() * DOTS.length),
        phase: rand() * Math.PI * 2,
        big: rand() < 0.1,
      })).filter((dt) => {
        const fx = dt.x / W
        return fx < 0.12 || fx > 0.6 || rand() < 0.25
      })
      sparkles = Array.from({ length: Math.max(3, Math.round(W / 60)) }, () => ({
        x: Math.floor(W * (0.58 + rand() * 0.42)), // hanya di sisi kanan, jauh dari judul
        y: Math.floor(2 + rand() * (H - 4)),
        c: Math.floor(rand() * 4),
        arm: 3 + Math.floor(rand() * 7),
        phase: rand() * Math.PI * 2,
      }))
      const pr = Math.max(3, Math.round(H * 0.16))
      planets = [
        { x: Math.round(W * 0.62), y: Math.round(H * 0.7), r: pr, body: rgb('#ff6fc4'), light: rgb('#ffc2e6'), dark: rgb('#9c2a7f'), ring: true },
        { x: Math.round(W * 0.9), y: Math.round(H * 0.28), r: Math.max(2, Math.round(pr * 0.6)), body: rgb('#4cc9f5'), light: rgb('#c4f2ff'), dark: rgb('#1f6f9e'), ring: false },
      ]
      comets = []
      // Dua bintang jatuh yang sedang melintas di bingkai diam.
      spawnComet(W * 0.6, H * 0.95, 12)
      spawnComet(W * 0.86, H * 1.05, 8)
    }

    function spawnComet(x?: number, y?: number, warm = 0) {
      const ang = -0.45 - rand() * 0.25
      const sp = 0.9 + rand() * 0.6 // piksel seni per bingkai (60 fps)
      const c: Comet = { x: x ?? W * (0.45 + rand() * 0.45), y: y ?? H + 2, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, c: cometIx++ % COMETS.length, trail: [] }
      for (let i = 0; i < warm; i++) moveComet(c)
      comets.push(c)
    }

    function moveComet(c: Comet) {
      c.trail.unshift({ x: c.x, y: c.y })
      if (c.trail.length > 26) c.trail.pop()
      c.x += c.vx
      c.y += c.vy
    }

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.ceil(r.width / PX))
      const h = Math.max(1, Math.ceil(r.height / PX))
      const changed = w !== W || h !== H
      W = w
      H = h
      buf.width = W
      buf.height = H
      img = bctx.createImageData(W, H)
      canvas.width = Math.round(W * PX * dpr)
      canvas.height = Math.round(H * PX * dpr)
      if (changed) populate()
      paint()
    }

    function paint() {
      if (!img) return
      const d = img.data
      const put = (x: number, y: number, c: RGB) => {
        x = Math.round(x)
        y = Math.round(y)
        if (x < 0 || y < 0 || x >= W || y >= H) return
        const o = (y * W + x) * 4
        d[o] = c[0]
        d[o + 1] = c[1]
        d[o + 2] = c[2]
        d[o + 3] = 255
      }

      // 1) Angkasa + nebula.
      const drift = t * 0.012
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const fx = x / W
          // Nebula menebal ke kanan dan sepanjang pita serong, menipis di sisi judul.
          const side = Math.min(1, Math.max(0, (fx - 0.12) / 0.55))
          const band = 1 - Math.min(1, Math.abs(y / H - (0.85 - fx * 0.7)) * 1.6)
          let n = noise(x * 0.045 + drift, y * 0.09 - drift * 0.4) * (0.55 + 0.45 * band) * (0.25 + 0.75 * side)
          n += (bayer(x, y) - 0.5) * 0.09
          let col: RGB = SPACE[bayer(x, y) < 0.3 + 0.2 * side ? 1 : 0]
          const lv = Math.floor((n - 0.3) / 0.075)
          if (lv >= 0) {
            const h = hueNoise(x * 0.02 - drift * 0.5, y * 0.05)
            const fam = NEBULA[h < 0.42 ? 0 : h < 0.6 ? 1 : 2]
            col = fam[Math.min(3, lv)]
          }
          put(x, y, col)
        }
      }

      // 2) Titik bintang (berkelip saat aktif).
      for (const dt of dots) {
        const tw = Math.sin(t * 0.08 + dt.phase)
        if (tw < -0.75) continue
        put(dt.x, dt.y, DOTS[dt.c])
        if (dt.big && tw > 0.2) {
          put(dt.x + 1, dt.y, DOTS[dt.c])
          put(dt.x, dt.y + 1, DOTS[dt.c])
          put(dt.x + 1, dt.y + 1, DOTS[dt.c])
        }
      }

      // 3) Planet: bola berbayang + kilau; yang besar bercincin.
      for (const p of planets) {
        for (let y = -p.r; y <= p.r; y++) {
          for (let x = -p.r; x <= p.r; x++) {
            const q = (x * x + y * y) / (p.r * p.r)
            if (q > 1) continue
            const lit = (-x - y) / (p.r * 1.4) + 0.2
            const c = lit > 0.55 ? p.light : lit < -0.35 || (lit < -0.1 && bayer(p.x + x, p.y + y) > 0.5) ? p.dark : p.body
            put(p.x + x, p.y + y, c)
          }
        }
        put(p.x - Math.round(p.r * 0.4), p.y - Math.round(p.r * 0.45), [255, 255, 255])
        if (p.ring) {
          for (let x = -p.r * 2; x <= p.r * 2; x++) {
            const y = Math.round(x * 0.28)
            const behind = Math.abs(x) < p.r * 0.9 && y < 0 && x * x + y * y < p.r * p.r
            if (!behind) put(p.x + x, p.y + y, (x & 1) === 0 ? p.light : p.body)
          }
        }
      }

      // 4) Bintang bersinar: inti + sinar silang tipis yang memudar lewat dither.
      for (const sp of sparkles) {
        const pulse = 0.75 + 0.25 * Math.sin(t * 0.05 + sp.phase)
        const arm = Math.round(sp.arm * pulse)
        const core: RGB = [[255, 255, 255], [255, 236, 170], [190, 235, 255], [255, 190, 230]][sp.c] as RGB
        const ray: RGB = [[170, 200, 255], [255, 190, 110], [90, 190, 255], [230, 120, 220]][sp.c] as RGB
        for (let i = 1; i <= arm; i++) {
          if (i > 2 && bayer(sp.x + i, sp.y + i) > 1 - i / (arm + 1)) continue
          const c = i <= 1 ? core : ray
          put(sp.x + i, sp.y, c)
          put(sp.x - i, sp.y, c)
          put(sp.x, sp.y + Math.ceil(i / 2), c)
          put(sp.x, sp.y - Math.ceil(i / 2), c)
        }
        put(sp.x, sp.y, core)
      }

      // 5) Bintang jatuh: satu warna, ekor menebal di dekat kepala dan berbintik ke ujung (seperti awan).
      for (const c of comets) {
        const [body, light, dark] = COMETS[c.c]
        c.trail.forEach((p, i) => {
          const k = 1 - i / c.trail.length
          const w = Math.max(0, Math.round(2.4 * k))
          for (let oy = -w; oy <= w; oy++) {
            for (let ox = -w; ox <= w; ox++) {
              if (ox * ox + oy * oy > w * w + 1) continue
              const px = p.x + ox
              const py = p.y + oy
              if (bayer(Math.round(px), Math.round(py)) > k + 0.15) continue
              const v = bayer(Math.round(px) + 1, Math.round(py) + 2)
              put(px, py, v > 0.7 ? light : v < 0.25 ? dark : body)
            }
          }
        })
        // Kepala bersudut empat.
        put(c.x, c.y, [255, 255, 255])
        for (let i = 1; i <= 3; i++) {
          const col = i === 1 ? light : body
          put(c.x + i, c.y, col)
          put(c.x - i, c.y, col)
          put(c.x, c.y + i, col)
          put(c.x, c.y - i, col)
        }
        put(c.x + 1, c.y + 1, light)
        put(c.x - 1, c.y - 1, light)
        put(c.x + 1, c.y - 1, light)
        put(c.x - 1, c.y + 1, light)
      }

      bctx.putImageData(img, 0, 0)
      ctx.imageSmoothingEnabled = false
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.drawImage(buf, 0, 0, canvas.width, canvas.height)
    }

    function step(k: number) {
      t += k
      spawnIn -= k
      if (s.target > 0 && (spawnIn <= 0 || comets.length < 2)) {
        spawnComet()
        spawnIn = 40 + rand() * 50
      }
      // Gerak bintang jatuh ikut melambat bersama waktu.
      moveAcc += k
      while (moveAcc >= 1) {
        comets.forEach(moveComet)
        moveAcc -= 1
      }
      comets = comets.filter((c) => c.trail.length === 0 || c.trail[c.trail.length - 1].y > -6)
    }

    const loop = () => {
      s.speed += (s.target - s.speed) * 0.07
      step(s.speed)
      paint()
      if (s.target > 0 || s.speed > 0.02) s.raf = requestAnimationFrame(loop)
      else {
        s.speed = 0
        s.raf = 0
      }
    }

    s.kick = () => {
      if (reduced) return
      if (!s.raf) s.raf = requestAnimationFrame(loop)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    return () => {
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
