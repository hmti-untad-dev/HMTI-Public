/**
 * Dither HMTI: gradasi dan pemandangan Teluk Palu yang digambar sebagai sel dengan tujuh nada (0 = kosong).
 * Semua fungsi murni dan hasilnya tetap, jadi bisa diuji tanpa kanvas. Warnanya token --dither-1..6 (tokens.css).
 */

/** Jumlah nada; nada 0 transparan supaya latar bagian tetap terlihat. */
export const TONES = 7

const BAYER = (() => {
  let m = [[0]]
  while (m.length < 8) {
    const n = m.length
    m = Array.from({ length: n * 2 }, (_, y) => Array.from({ length: n * 2 }, (_, x) => 4 * m[y % n][x % n] + [0, 2, 3, 1][(y < n ? 0 : 2) + (x < n ? 0 : 1)]))
  }
  return Float32Array.from(m.flat(), (v) => (v + 0.5) / 64)
})()

/** Derau tetap 0..1 dari dua bilangan bulat. */
function hash(x: number, y: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/** Ambang Bayer 8x8 dengan sedikit derau, supaya terasa berbutir dan pola kisinya tidak kaku. */
export const threshold = (x: number, y: number) => BAYER[(y & 7) * 8 + (x & 7)] * 0.84 + hash(x, y) * 0.15 + 0.004

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const smooth = (v: number) => v * v * (3 - 2 * v)
const bump = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2))

/** Derau halus satu dimensi, 0..1. */
function noise(x: number, seed: number, octaves = 4, rough = 0.52): number {
  let sum = 0
  let amp = 1
  let total = 0
  for (let o = 0; o < octaves; o++) {
    const u = x * 2 ** o
    const i = Math.floor(u)
    const t = smooth(u - i)
    sum += amp * (hash(i, seed * 31 + o) * (1 - t) + hash(i + 1, seed * 31 + o) * t)
    total += amp
    amp *= rough
  }
  return sum / total
}

/** Nilai pecahan (0..6) menjadi nada. `progress` 0..1 dipakai saat gradasi muncul bertahap. */
export function quantize(values: Float32Array, w: number, progress = 1, out = new Uint8Array(values.length)): Uint8Array {
  for (let i = 0; i < values.length; i++) {
    const v = values[i] * progress
    out[i] = v <= 0 ? 0 : clamp(Math.floor(v + threshold(i % w, (i / w) | 0)), 0, TONES - 1)
  }
  return out
}

/** Sisi satu blok pendar, dalam sel. */
export const GLOW = 6

/**
 * Pendar CRT: seberapa banyak titik terang (nada 5 dan 6) di tiap blok GLOW x GLOW sel, 0..1, dihaluskan supaya
 * cahayanya merambat ke luar sumbernya. Kanvasnya kecil dan diperbesar browser, jadi tidak perlu filter blur.
 */
export function glowMap(tones: Uint8Array, w: number): Float32Array {
  const h = tones.length / w
  const gw = Math.ceil(w / GLOW)
  const gh = Math.ceil(h / GLOW)
  let map = new Float32Array(gw * gh)
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) if (tones[i] > 4) map[((y / GLOW) | 0) * gw + ((x / GLOW) | 0)] += tones[i] === 6 ? 1 : 0.5
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) map[y * gw + x] /= Math.min(GLOW, w - x * GLOW) * Math.min(GLOW, h - y * GLOW)
  // Sekali mendatar, sekali tegak (bobot 1-2-1); tepi memakai blok terluar.
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const next = new Float32Array(map.length)
    for (let y = 0; y < gh; y++)
      for (let x = 0; x < gw; x++) {
        const a = map[Math.max(0, y - dy) * gw + Math.max(0, x - dx)]
        const b = map[Math.min(gh - 1, y + dy) * gw + Math.min(gw - 1, x + dx)]
        next[y * gw + x] = (a + 2 * map[y * gw + x] + b) / 4
      }
    map = next
  }
  return map
}

/** Lama satu putaran pita cahaya di footer. */
export const BAND_SECONDS = 8

/** Pita cahaya CRT: kuatnya 0..1 di baris y pada detik t. Turun dari atas ke bawah; awal dan akhir putarannya di luar layar. */
export function bandAt(y: number, t: number, h: number): number {
  const half = h * 0.16
  const center = ((t % BAND_SECONDS) / BAND_SECONDS) * (h + 2 * half) - half
  return smooth(clamp(1 - Math.abs(y - center) / half))
}

export type FieldShape = 'punggung' | 'ombak' | 'kisi' | 'cahaya' | 'naik' | 'larut' | 'kabut' | 'terbit' | 'lapis1' | 'lapis2' | 'lapis3' | 'tutup'

/**
 * Nilai gradasi per sel.
 * Kepala halaman (dari kanan atas): punggung = lereng berlapis, ombak = pita bergelombang, kisi = undakan kotak,
 * cahaya = lingkaran. Lainnya: naik = dari tepi bawah (hero), larut = dari tepi atas, kabut = pita di tepi bawah.
 * Hero desktop: terbit = naik yang lebih tinggi dan kuat; lapis1..3 = ombak berlapis dari belakang ke depan, badannya
 * tidak tembus; tutup = tepi yang memadat ke bawah, dicat warna bagian berikutnya.
 */
export function fieldValues(shape: FieldShape, w: number, h: number): Float32Array {
  const out = new Float32Array(w * h)
  // Jangkauan dari sudut kanan atas, dalam sel: tidak melewati 62% lebar.
  const reach = Math.min(w * 0.62, 260)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = w - 1 - x
      let v = 0
      if (shape === 'terbit') {
        const t = (y + 1) / h - 0.1 + 0.2 * (noise(x / 110, 3, 3) - 0.5) + 0.1 * Math.cos((x / w - 0.5) * Math.PI * 2)
        v = 4.8 * clamp(t) ** 1.25
      } else if (shape === 'lapis1' || shape === 'lapis2' || shape === 'lapis3') {
        const k = Number(shape[5])
        const u = (x - w / 2) / (150 - k * 22)
        const crest = h * (0.1 + 0.34 * noise(u + 40, 50 + k, 3, 0.45)) + h * 0.07 * Math.sin(u * 2.3 + k * 2)
        if (y >= crest) v = 1 + (0.9 + k * 1.05) * clamp(1 - (y - crest) / (h * 0.62)) ** 1.3 + 0.5 * (noise(x / 40 + y / 16, 70 + k, 3) - 0.5)
        if (y >= crest) v = Math.max(v, 1)
      } else if (shape === 'tutup') {
        v = 1.25 * clamp((y + 1) / h - 0.12 + 0.3 * (noise(x / 60, 91, 3) - 0.5)) ** 1.4
      } else if (shape === 'naik') {
        const t = (y + 1) / h - 0.12 + 0.13 * (noise(x / 90, 3, 2) - 0.5) + 0.05 * Math.cos((x / w - 0.5) * Math.PI * 2)
        v = 3.5 * clamp(t) ** 2
      } else if (shape === 'larut') {
        v = 2 * clamp(1 - y / h - 0.35 * noise(x / 70, 9, 3)) ** 1.5
      } else if (shape === 'kabut') {
        const t = (y + 1) / h
        v = 3 * clamp(t * 1.15 - 0.25) ** 1.7 * (0.35 + 1.1 * noise(x / 60 + y / 26, 21, 3))
      } else {
        const fade = clamp(1 - Math.hypot(dx, y * 1.25) / reach)
        if (fade <= 0) continue
        if (shape === 'cahaya') {
          const d = Math.hypot(dx - reach * 0.16, y + 4)
          v = 4.4 * fade ** 1.5 + 0.75 * fade * Math.sin(d / 5.5)
        } else if (shape === 'ombak') {
          const s = y / 15 + 0.55 * Math.sin(dx / 21) + 0.3 * Math.sin(dx / 9 + 1) + dx / 70
          v = 4.6 * fade ** 1.35 * (0.3 + 0.7 * (1 - (s - Math.floor(s))))
        } else if (shape === 'punggung') {
          for (let k = 0; k < 4; k++) {
            const edge = k * 19 - 14 + dx * (0.16 + k * 0.07) + 16 * (noise(dx / 34, 40 + k, 4) - 0.5)
            if (y >= edge) v = 4.8 * fade ** 1.25 * clamp(1 - (y - edge) / 34, 0.16)
          }
        } else {
          const bx = Math.floor(dx / 9)
          const by = Math.floor(y / 9)
          const step = clamp(1 - Math.hypot(bx * 9 + 4, (by * 9 + 4) * 1.25) / reach)
          v = Math.min(fade * 9, 5 * step ** 1.4 * (0.66 + 0.46 * hash(bx, by + 77)))
        }
      }
      out[y * w + x] = Math.max(0, v)
    }
  return out
}

export type Box = { x: number; y: number; w: number; h: number }

/** Kosongkan sel di sekitar kotak teks (satuan sel), lalu kembali penuh perlahan, supaya huruf tidak tertimpa titik. */
export function clearAround(values: Float32Array, w: number, boxes: readonly Box[], pad = 3, soft = 16): Float32Array {
  for (let i = 0; i < values.length; i++) {
    if (values[i] <= 0) continue
    const x = i % w
    const y = (i / w) | 0
    let d = Infinity
    for (const b of boxes) d = Math.min(d, Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)))
    if (d < pad + soft) values[i] *= smooth(clamp((d - pad) / soft))
  }
  return values
}

/** Seberapa dekat tiap sel dengan teks: 1 di teks, turun halus ke 0. */
function closeness(w: number, h: number, boxes: readonly Box[], pad: number, soft: number): Float32Array {
  const out = new Float32Array(w * h)
  const far = pad + soft
  for (const b of boxes)
    for (let y = Math.max(0, Math.floor(b.y - far)); y < Math.min(h, b.y + b.h + far); y++)
      for (let x = Math.max(0, Math.floor(b.x - far)); x < Math.min(w, b.x + b.w + far); x++) {
        const d = Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h))
        const v = smooth(clamp(1 - (d - pad) / soft))
        if (v > out[y * w + x]) out[y * w + x] = v
      }
  return out
}

/** Seperti clearAround, tetapi hanya meredup ke nada paling samar (1), supaya cahaya yang kuat tidak tampak berlubang. */
export function dimAround(values: Float32Array, w: number, boxes: readonly Box[]): Float32Array {
  const near = closeness(w, values.length / w, boxes, 2, 34)
  for (let i = 0; i < values.length; i++) if (values[i] > 1) values[i] += (1 - values[i]) * near[i]
  return values
}

export type Cursor = { x: number; y: number; strength: number }
export type PaluScene = { frame: (t: number, cursor?: Cursor) => Uint8Array }

/** Punggungan dari yang terjauh: tinggi dasar, nada puncak dan kaki, benih, dan besar tonjolannya. */
const RIDGES = [
  { height: (x: number) => 0.3 + 0.34 * bump(x, 0.18, 0.3) + 0.16 * bump(x, 0.9, 0.22), top: 1.5, foot: 0.4, seed: 3, amp: 0.34 },
  { height: (x: number) => 0.1 + 0.54 * bump(x, 0.1, 0.22) + 0.28 * bump(x, 1, 0.18), top: 2.7, foot: 1, seed: 5, amp: 0.36 },
  { height: (x: number) => -0.1 + 0.54 * bump(x, -0.02, 0.2) + 0.36 * bump(x, 1.06, 0.15), top: 4.2, foot: 1.9, seed: 8, amp: 0.34 },
]
/** Letak matahari/bulan dan kilaunya di air (pecahan lebar pemandangan). */
const LIGHT_X = 0.41
const TABLE = 1024

type Point = readonly [number, number]

/** Isi poligon cembung/cekung sel demi sel. */
function fillPolygon(points: readonly Point[], w: number, h: number, put: (i: number, x: number, y: number) => void) {
  const ys = points.map((p) => p[1])
  for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(h - 1, Math.ceil(Math.max(...ys))); y++) {
    const cuts: number[] = []
    points.forEach(([ax, ay], n) => {
      const [bx, by] = points[(n + 1) % points.length]
      if (ay <= y !== by <= y) cuts.push(ax + ((y - ay) / (by - ay)) * (bx - ax))
    })
    cuts.sort((a, b) => a - b)
    for (let c = 0; c + 1 < cuts.length; c += 2)
      for (let x = Math.max(0, Math.ceil(cuts[c])); x <= Math.min(w - 1, Math.floor(cuts[c + 1])); x++) put(y * w + x, x, y)
  }
}

/** Baris batu dari yang terjauh: letak puncak (pecahan tinggi), lebar dan tinggi batu (terhadap h), dan benih. */
const ROCK_ROWS = [
  { top: 0.8, width: 0.24, height: 0.15, seed: 101 },
  { top: 0.855, width: 0.38, height: 0.2, seed: 133 },
  { top: 0.925, width: 0.6, height: 0.27, seed: 177 },
]

/**
 * Batu Gajah Kampung Nelayan: tanggul pemecah ombak dari bongkahan bersudut. Tiap batu punya sisi atas yang menangkap
 * cahaya dan dua sisi depan yang gelap. Hasilnya terang 0 (celah) sampai 1 per sel, -1 = bukan batu.
 */
function breakwater(w: number, h: number, lightX: number, span: number): Float32Array {
  const rock = new Float32Array(w * h).fill(-1)
  for (const row of ROCK_ROWS) {
    const step = row.width * h * 0.8
    const half = Math.ceil(w / 2 / step) + 1
    for (let j = -half; j <= half; j++) {
      const rnd = (n: number) => hash(j * 17 + n, row.seed)
      const wide = row.width * h * (0.62 + 0.85 * rnd(1))
      const tall = row.height * h * (0.75 + 0.6 * rnd(2))
      const left = w / 2 + (j + (rnd(3) - 0.5) * 0.6) * step - wide / 2
      const top = row.top * h + (rnd(4) - 0.5) * 0.085 * h
      const px = (fx: number, fy: number): Point => [left + fx * wide, top + fy * tall]
      const tilt = (rnd(5) - 0.5) * 0.34
      const backL = px(0.16 + 0.16 * rnd(6), 0.02 + tilt)
      const backR = px(0.66 + 0.2 * rnd(7), 0.02 - tilt)
      const sideL = px(0, 0.24 + 0.2 * rnd(8) + tilt)
      const sideR = px(1, 0.2 + 0.24 * rnd(9) - tilt)
      const nose = px(0.25 + 0.5 * rnd(10), 0.36 + 0.2 * rnd(11))
      const footL = px(0.05, 1.3)
      const footR = px(0.95, 1.3)
      const foot = px(0.32 + 0.36 * rnd(12), 1.35)
      const outline = [backL, backR, sideR, footR, footL, sideL]
      // Celah gelap di sekeliling batu, supaya tiap bongkahan terbaca sendiri.
      for (const [ox, oy] of [[-1, 0], [1, 0]]) fillPolygon(outline.map(([x, y]) => [x + ox, y + oy] as const), w, h, (i) => (rock[i] = 0))
      const face = (points: Point[], base: number, fall: number) =>
        fillPolygon(points, w, h, (i, x, y) => {
          const grain = noise(x / 7 + y / 13 + j * 9, row.seed + 3, 3, 0.6) - 0.5
          const near = Math.exp(-(((x - lightX) / (span * 0.2)) ** 2))
          rock[i] = clamp(base * (1 + 0.75 * near) + grain * 0.34 - (fall * (y - top)) / tall, 0.02)
        })
      face([sideL, nose, foot, footL], 0.2 + 0.12 * rnd(13), 0.12)
      face([nose, sideR, footR, foot], 0.11 + 0.1 * rnd(14), 0.08)
      face([backL, backR, sideR, nose, sideL], 0.36 + 0.2 * rnd(15), 0.1)
    }
  }
  // Sela di bawah batu teratas selalu celah, bukan air.
  for (let x = 0; x < w; x++) {
    let under = false
    for (let i = x; i < rock.length; i += w) {
      if (rock[i] >= 0) under = true
      else if (under) rock[i] = 0
    }
  }
  return rock
}

/**
 * Teluk Palu dilihat dari Batu Gajah di Kampung Nelayan: tanggul batu di depan, teluk, lalu pegunungan barat berlapis.
 * Terang = sore, puncak depan paling pekat. Gelap = malam, siluet depan paling gelap dan air memantulkan bulan.
 * `text` = kotak teks yang duduk di atas pemandangan: nada di sekitarnya diredam sampai paling banyak 2 (kontras teks
 * tetap di atas 4,5:1), jadi terlihat seperti kabut.
 * `moon` = letak bulan/matahari dalam sel, bila bukan letak bakunya (dipakai banner tautan).
 * Bagian yang diam dihitung sekali; tiap bingkai hanya menghitung kabut, air, dan daerah kursor.
 */
export function createPalu(w: number, h: number, dark: boolean, text: readonly Box[] = [], moon?: number): PaluScene {
  const horizon = Math.round(h * 0.59)
  // Layar sempit melihat sebagian pemandangan, bukan gambar yang digencet.
  const span = Math.max(w, 300)
  // Tinggi pegunungan mengikuti lebar juga, supaya lerengnya tidak menjadi curam di footer yang tinggi.
  const relief = Math.min(horizon, span * 0.23)
  const at = (x: number) => 0.46 + (x - w / 2) / span + (0.04 * (span - w)) / span
  // Di HP cahayanya digeser ke kanan, menjauh dari sakelar tema.
  const lightX = moon ?? (w < 200 ? w * 0.7 : (LIGHT_X - at(0)) * span)
  const cells = w * h
  const value = new Float32Array(cells)
  const mist = new Float32Array(cells)
  const limit = new Float32Array(cells)
  const calm = closeness(w, h, text, 2, 22)
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) {
      limit[i] = threshold(x, y)
      // Nada 6 menjadi 1,95: pola masih samar terlihat, tetapi tidak pernah melewati nada 2.
      calm[i] = 1 - 0.675 * calm[i]
    }

  const lum = (v: number) => (dark ? clamp(4.5 - v * 0.95, 0.15, 4.3) : v)
  const sunY = horizon - relief * 0.7
  const sunR = Math.max(4.6, Math.min(h * 0.039, 6.5))
  const rock = breakwater(w, h, lightX, span)
  for (let y = 0; y < horizon; y++)
    for (let x = 0; x < w; x++) {
      const sky = clamp((y - horizon) / relief + 0.78) ** 1.8
      const d = Math.hypot(x - lightX, y - sunY)
      // Cakram utuh selama tidak benar-benar di belakang teks.
      if (d < sunR && calm[y * w + x] > 0.6) calm[y * w + x] = 1
      const halo = clamp(1 - d / (relief * 0.5)) ** 2 * clamp((y - 2) / 8)
      value[y * w + x] = dark ? sky * 2.3 + halo * 1.6 + (d < sunR ? 6 : 0) : sky * 1.15 + halo * 0.9 + (d < sunR ? 1.2 : 0)
    }
  RIDGES.forEach((ridge, k) => {
    const height = (x: number) => ridge.height(at(x)) + ridge.amp * (noise(at(x) * 3.4 + 7, ridge.seed, 6, 0.5) - 0.5)
    for (let x = 0; x < w; x++) {
      const crest = Math.max(4, horizon - height(x) * relief * 0.88)
      const slope = ((height(x + 2) - height(x - 2)) / 4) * span
      for (let y = Math.ceil(crest); y < horizon; y++) {
        const depth = (y - crest) / Math.max(horizon - crest, 1)
        const grain = noise(at(x) * 11 + (y / h) * 3.2 * (at(x) < 0.5 ? 1 : -1), ridge.seed + 20, 4, 0.6)
        const v = ridge.top + (ridge.foot - ridge.top) * depth ** 0.8 + clamp(-slope * 0.5, -0.9, 1.1) * (1 - depth * 0.6) + (grain - 0.5) * 1.7
        const i = y * w + x
        value[i] = lum(Math.max(v, 0.2))
        // Kabut mengumpul di kaki tiap punggungan, paling tebal di lapisan belakang. Selalu > 0 supaya ikut kursor.
        mist[i] = Math.max(0.001, smooth(clamp((depth - 0.25) / 0.6)) * (1 - k * 0.22))
      }
    }
  })

  const table = (seed: number, size: number, octaves: number) => {
    const t = new Float32Array(TABLE)
    // Ujung tabel disambung halus ke awalnya supaya pergeseran tidak pernah patah.
    for (let i = 0; i < TABLE; i++) {
      const mix = smooth(clamp((i - TABLE + 128) / 128))
      t[i] = noise(i / size, seed, octaves) * (1 - mix) + noise((i - TABLE) / size, seed, octaves) * mix
    }
    return t
  }
  const waves = Array.from({ length: 7 }, (_, i) => table(60 + i, 26 - i * 2, 4))
  const drift = Array.from({ length: 4 }, (_, i) => table(80 + i, 46, 3))

  // Air: nada dasar dan jalur kilau per sel dihitung sekali. Tepi batu ditandai untuk buih.
  const glow = new Float32Array(cells)
  const shore = new Uint8Array(cells)
  const sea = Math.max(h - horizon, 1)
  for (let y = horizon; y < h; y++) {
    const d = (y - horizon) / sea
    const spread = span * (0.03 + 0.09 * d)
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (rock[i] >= 0) continue
      value[i] = 0.9 + 3.9 * d ** 0.8
      glow[i] = Math.exp(-(((x - lightX) / spread) ** 2)) * (1 - 0.45 * d)
      if ((i + w < cells && rock[i + w] >= 0) || (i + 2 * w < cells && rock[i + 2 * w] >= 0)) shore[i] = 1
    }
  }

  // Pita cahaya: baris yang dilewati lebih terang. Pengali, jadi langit yang kosong tetap kosong.
  const beamAt = (y: number, t: number) => 1 + (dark ? 0.24 : -0.08) * bandAt(y, t, h)
  // Di malam hari pita berhenti di bawah nada yang berpendar, supaya lewatnya samar dan bukan seperti lampu sorot.
  const sweep = (v: number, beam: number) => Math.min(beam > 1 ? Math.max(v, Math.min(v * beam, 4.1)) : v * beam, 6)
  const rockTone = (i: number, lit: number, beam = 1) => {
    const bright = rock[i] * (1 + lit * 0.45)
    return (sweep(dark ? 0.1 + bright * 4.4 : 6 - bright * 4.9, beam) * calm[i] + limit[i]) | 0
  }
  // Langit dan batu tidak bergerak: disimpan sebagai dasar, tinggal disalin tiap bingkai.
  const still = new Uint8Array(cells)
  for (let i = 0; i < cells; i++) still[i] = Math.min(TONES - 1, rock[i] >= 0 ? rockTone(i, 0) : (value[i] * calm[i] + limit[i]) | 0)
  const tones = new Uint8Array(cells)
  const light = new Float32Array(cells)
  const reach = Math.min(h * 0.36, 48)
  let area = { x0: 0, x1: 0, y0: 0, y1: 0 }

  /** Cahaya kursor hanya ditulis (dan dibersihkan) di kotak sekitar kursor. */
  const shine = (cursor?: Cursor) => {
    for (let y = area.y0; y < area.y1; y++) light.fill(0, y * w + area.x0, y * w + area.x1)
    area = { x0: 0, x1: 0, y0: 0, y1: 0 }
    if (!cursor || cursor.strength <= 0.01) return
    const x0 = clamp(Math.floor(cursor.x - reach), 0, w)
    const x1 = clamp(Math.ceil(cursor.x + reach), 0, w)
    const y0 = clamp(Math.floor(cursor.y - reach / 1.3), 0, h)
    const y1 = clamp(Math.ceil(cursor.y + reach / 1.3), 0, h)
    area = { x0, x1, y0, y1 }
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const d = Math.hypot(x - cursor.x, (y - cursor.y) * 1.3) / reach
        if (d < 1) light[y * w + x] = cursor.strength * smooth(1 - d)
      }
  }

  const frame = (t: number, cursor?: Cursor) => {
    shine(cursor)
    tones.set(still)
    // Langit dan batu diam, jadi hanya baris yang sedang dilewati pita yang dihitung ulang.
    for (let y = 0; y < h; y++) {
      const beam = beamAt(y, t)
      if (beam === 1) continue
      for (let i = y * w; i < (y + 1) * w; i++) {
        if (rock[i] >= 0) tones[i] = Math.min(TONES - 1, rockTone(i, 0, beam))
        else if (y < horizon && mist[i] === 0) tones[i] = Math.min(TONES - 1, (sweep(value[i], beam) * calm[i] + limit[i]) | 0)
      }
    }
    const haze = dark ? 2.1 : 0.25
    const lift = dark ? 1.3 : 1
    for (let y = 0; y < horizon; y++) {
      const row = drift[(y >> 3) & 3]
      const next = drift[((y >> 3) + 1) & 3]
      const blend = (y & 7) / 8
      const beam = beamAt(y, t)
      const shift = Math.floor(t * 2.2) + y * 3
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (mist[i] === 0) continue
        const lit = light[i]
        const n = row[(x + shift) & (TABLE - 1)] * (1 - blend) + next[(x + shift + 24) & (TABLE - 1)] * blend
        const m = mist[i] * clamp((n - 0.3) * 2.2) * (1 - lit) * 0.8
        // Punggungan di dekat kursor tersibak: lebih terang di malam hari, lebih pekat di sore hari.
        const v = value[i] + (haze - value[i]) * m + lit * lift
        tones[i] = Math.min(TONES - 1, (sweep(v, beam) * calm[i] + limit[i]) | 0)
      }
    }
    for (let y = horizon; y < h; y++) {
      const d = (y - horizon) / sea
      const beam = beamAt(y, t)
      const row = waves[(y * 5) % 7]
      const shift = Math.floor(t * (1.4 + d * 3.2) * (y % 2 ? 1 : -1)) + y * 97
      for (let x = 0, i = y * w; x < w; x++, i++) {
        if (rock[i] >= 0) continue
        const n = row[(x + shift) & (TABLE - 1)]
        let v: number
        // Buih tipis yang datang dan pergi di tepi batu.
        if (shore[i] && n > 0.5 + 0.1 * Math.sin(t * 0.9 + x / 23)) v = dark ? 4.2 : 0.5
        else {
          const glint = n > 0.42 ? glow[i] + light[i] * 0.95 : 0
          const base = value[i] + (n - 0.5) * 3
          v = dark ? clamp(3.3 - base * 0.62 + glint * 3.6, 0.15, 6) : clamp(base - glint * 2.7, 0.1, 5.7)
        }
        tones[i] = Math.min(TONES - 1, (sweep(v, beam) * calm[i] + limit[i]) | 0)
      }
    }
    for (let y = Math.max(area.y0, horizon); y < area.y1; y++)
      for (let i = y * w + area.x0; i < y * w + area.x1; i++) if (rock[i] >= 0 && light[i] > 0) tones[i] = Math.min(TONES - 1, rockTone(i, light[i], beamAt(y, t)))
    return tones
  }
  return { frame }
}
