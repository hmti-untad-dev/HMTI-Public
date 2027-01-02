import SPRITE from '../assets/teemo.json'

/**
 * Perilaku Teemo sebagai fungsi murni: satu objek Cat masuk, objek Cat berikutnya keluar. Komponen mascot/Teemo.tsx
 * hanya menjalankan waktu dan memindahkan hasilnya ke layar. Gambarnya dibuat scripts/teemo/gen.py.
 */
export { SPRITE }
export type Anim = keyof typeof SPRITE.anim
type Act = 'duduk' | 'menoleh' | 'jalan' | 'lari' | 'lompat' | 'dielus' | 'main' | 'regang' | 'menguap' | 'tidur' | 'gantung' | 'jatuh' | 'mendarat' | 'pulang' | 'mandi'

/** `t` lama di gerakan ini (ms), `for` batasnya, `x` tepi kiri sprite (px), `y` tinggi dari lantai (px), `vy` laju jatuh (px/dtk),
 * `goal` tujuan jalan atau lari, `puff` bulunya sedang mengembang karena digoyang. */
export type Cat = { act: Act; t: number; for: number; x: number; y: number; vy: number; dir: 1 | -1; goal: number | null; puff: boolean; shake: Shake }
/** Goyangan selama diseret: `n` kali berbalik arah, titik terjauh `at`, arah `way`, waktu balik terakhir `t`. */
type Shake = { n: number; at: number; way: 1 | -1; t: number }
/** Lintasan (px). `avoid`: titik yang tidak dipakai berhenti, yaitu tempat bebek. `busy`: pengunjung sedang di dekatnya. */
export type Track = { min: number; max: number; avoid: number; busy: boolean }

const WALK = 42 // px per detik, seirama dengan langkah kaki
const RUN = 190
const HOME = 84 // pulang ke pos: langkah dan putaran frame dua kali lebih cepat
const GRAVITY = 2600
const LAND_MS = 320
const PET_MS = 1800
const AVOID = 110
const BLINK_EVERY = 4300

const SHAKE_SIZE = 30 // px; getaran tangan yang lebih kecil diabaikan
const SHAKE_MS = 450 // jeda terlama antar balikan arah
const SHAKES = 4
const STILL: Shake = { n: 0, at: 0, way: 1, t: 0 }

export const START: Cat = { act: 'duduk', t: 0, for: 5000, x: 0, y: 0, vy: 0, dir: 1, goal: null, puff: false, shake: STILL }

const info = (a: Anim) => SPRITE.anim[a] as { baris: number; frame: number; fps: number; angkat?: number[] }
const once = (a: Anim) => (info(a).frame / info(a).fps) * 1000

export function frameAt(a: Anim, t: number, loop = true) {
  const { frame, fps } = info(a)
  const i = Math.floor((t / 1000) * fps + 1e-6)
  return loop ? i % frame : Math.min(i, frame - 1)
}

const begin = (cat: Cat, act: Act, ms: number): Cat => ({ ...cat, act, t: 0, for: ms, goal: null })
const sit = (cat: Cat, rnd: () => number) => begin({ ...cat, puff: false }, 'duduk', 5000 + rnd() * 7000)

function walk(cat: Cat, { min, max, avoid }: Track, rnd: () => number): Cat {
  let goal = min + rnd() * (max - min)
  if (Math.abs(goal - avoid) < AVOID) goal = avoid + AVOID <= max ? avoid + AVOID : Math.max(min, avoid - AVOID)
  if (Math.abs(goal - cat.x) < 40) return sit(cat, rnd)
  return { ...cat, act: 'jalan', t: 0, for: Infinity, goal, dir: goal > cat.x ? 1 : -1 }
}

/** Gerakan berikutnya setelah yang sekarang selesai. Jedanya panjang supaya tidak mengganggu orang membaca. */
function next(cat: Cat, track: Track, rnd: () => number): Cat {
  if (cat.act === 'menguap' && !track.busy) return begin(cat, 'tidur', 14_000 + rnd() * 10_000)
  if (cat.act === 'tidur') return begin(cat, 'regang', once('regang'))
  if (cat.act !== 'duduk' || track.busy) return sit(cat, rnd)
  const r = rnd()
  if (r < 0.4) return walk(cat, track, rnd)
  if (r < 0.55) return begin(cat, 'menoleh', once('menoleh'))
  if (r < 0.72) return begin(cat, 'main', once('main') * 3)
  if (r < 0.84) return begin(cat, 'regang', once('regang'))
  return begin(cat, 'menguap', once('menguap'))
}

export function advance(cat: Cat, dt: number, track: Track, rnd: () => number = Math.random): Cat {
  const t = cat.t + dt
  if (cat.act === 'gantung') return { ...cat, t }
  if (cat.act === 'jatuh') {
    const vy = cat.vy + (GRAVITY * dt) / 1000
    const y = cat.y - (vy * dt) / 1000
    return y > 0 ? { ...cat, t, y, vy } : { ...begin(cat, 'mendarat', LAND_MS), y: 0, vy: 0 }
  }
  if (cat.act === 'mendarat') {
    if (t < cat.for) return { ...cat, t }
    // Posnya di tepi kiri lintasan, di samping bebek.
    return { ...cat, act: 'pulang', t: 0, for: Infinity, goal: track.min, dir: track.min > cat.x ? 1 : -1 }
  }
  // Dilepas di luar lintasan: ia berjalan masuk, bukan berpindah tiba-tiba.
  const x = cat.act === 'pulang' ? cat.x : Math.max(track.min, Math.min(track.max, cat.x))
  const now = { ...cat, x, t }
  if (cat.goal !== null) {
    if (cat.act === 'jalan' && track.busy) return sit(now, rnd)
    const goal = Math.max(track.min, Math.min(track.max, cat.goal))
    const step = ((cat.act === 'lari' ? RUN : cat.act === 'pulang' ? HOME : WALK) * dt) / 1000
    if (Math.abs(goal - x) <= step) {
      const there = { ...now, x: goal }
      // Sampai di pos: mandi dulu, baru duduk.
      return cat.act === 'pulang' ? begin(there, 'mandi', once('mandi') * 4) : sit(there, rnd)
    }
    return { ...now, goal, x: x + Math.sign(goal - x) * step }
  }
  return now.t >= cat.for ? next(now, track, rnd) : now
}

const airborne = (cat: Cat) => cat.act === 'gantung' || cat.act === 'jatuh'

/** Diangkat kursor atau jari: dipanggil terus selama diseret. */
export function hold(cat: Cat, x: number, y: number): Cat {
  const at = { x, y: Math.max(0, y), vy: 0 }
  const pos = x + at.y / 2 // satu angka untuk goyangan mendatar maupun tegak
  if (cat.act !== 'gantung') return { ...begin(cat, 'gantung', Infinity), ...at, shake: { ...STILL, at: pos } }
  const shake = track(cat.shake, pos, cat.t)
  return { ...cat, ...at, shake, puff: cat.puff || shake.n >= SHAKES }
}

/** Mencatat balikan arah: bergerak cukup jauh berlawanan dari titik terjauh terakhir. */
function track(s: Shake, pos: number, t: number): Shake {
  const ahead = (pos - s.at) * s.way
  if (ahead > 0) return { ...s, at: pos }
  if (-ahead < SHAKE_SIZE) return s
  return { n: t - s.t <= SHAKE_MS ? s.n + 1 : 1, at: pos, way: s.way === 1 ? -1 : 1, t }
}

export const drop = (cat: Cat): Cat => (cat.act === 'gantung' ? { ...begin(cat, 'jatuh', Infinity), vy: 0 } : cat)

export const poke = (cat: Cat) => (airborne(cat) ? cat : begin({ ...cat, puff: false }, 'lompat', once('lompat')))

export function pet(cat: Cat): Cat {
  if (airborne(cat)) return cat
  return cat.act === 'dielus' ? { ...cat, for: cat.t + PET_MS } : begin({ ...cat, puff: false }, 'dielus', PET_MS)
}

export const runTo = (cat: Cat, goal: number): Cat => (airborne(cat) ? cat : { ...cat, puff: false, act: 'lari', t: 0, for: Infinity, goal, dir: goal >= cat.x ? 1 : -1 })

/** Gambar yang tampil sekarang. `look`: kursor ada di kiri (-1), kanan (1), atau tidak bergerak (0). */
export function view(cat: Cat, look: -1 | 0 | 1): { anim: Anim; frame: number; lift: number; flip: boolean } {
  const flipped = cat.dir < 0
  // Jatuh dan mendarat memakai frame turun dan jongkok dari lompatan; tingginya dari `y`, bukan dari `angkat`.
  if (cat.act === 'jatuh' || cat.act === 'mendarat') {
    const pose = cat.act === 'mendarat' ? 2 : cat.t < 120 ? 0 : 1
    return cat.puff ? { anim: 'jatuh-kembang', frame: pose, lift: 0, flip: flipped } : { anim: 'lompat', frame: pose + 3, lift: 0, flip: flipped }
  }
  let anim: Anim = cat.act === 'pulang' ? 'jalan' : cat.act
  if (cat.puff) {
    if (anim === 'gantung' || anim === 'jalan') anim = `${anim}-kembang`
    // Dua putaran pertama mandi masih mengembang, sisanya sudah rapi.
    else if (anim === 'mandi' && cat.t < once('mandi') * 2) anim = 'mandi-kembang'
  }
  let t = cat.act === 'pulang' ? cat.t * (HOME / WALK) : cat.t
  if (cat.act === 'duduk') {
    const b = (cat.t % BLINK_EVERY) - (BLINK_EVERY - once('kedip'))
    if (b >= 0) [anim, t] = ['kedip', b]
    else if (look) anim = look < 0 ? 'lirik-kiri' : 'lirik-kanan'
  }
  const frame = frameAt(anim, t, !['kedip', 'lompat', 'regang', 'menguap'].includes(anim))
  // Pose duduk tidak dibalik: wajahnya menghadap depan, dan arah lirikannya sudah benar.
  const flip = flipped && ['jalan', 'jalan-kembang', 'lari', 'lompat', 'main', 'regang', 'tidur'].includes(anim)
  return { anim, frame, lift: info(anim).angkat?.[frame] ?? 0, flip }
}

const LINES = ['Meong!', 'Hah?! Kaget…', 'Teemo di sini.', 'Elus lagi dong.', 'Jangan lupa istirahat.', 'Sudah minum air?']
/** Sapaan ke berapa yang membuka kredit rahasia, dan petunjuknya sebelum itu. */
const SECRET_AT = 5
const HINTS: Record<number, string> = { 3: 'Mau tahu rahasia?', 4: 'Sekali lagi…' }

export function greet(before: number): { count: number; secret: boolean; line: string | null } {
  const count = before + 1
  if (count >= SECRET_AT) return { count: 0, secret: true, line: null }
  return { count, secret: false, line: HINTS[count] ?? LINES[count % LINES.length] }
}
