import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { advance, type Cat, drop, frameAt, greet, hold, pet, poke, runTo, SPRITE, START, view } from './teemo'

const TRACK = { min: 0, max: 800, avoid: 300 }
const calm = { ...TRACK, busy: false }
const held = { ...TRACK, busy: true }

/** Ukuran PNG dari kepala berkasnya. */
const size = (file: string) => {
  const b = readFileSync(file)
  return [b.readUInt32BE(16), b.readUInt32BE(20)]
}
/** Angka acak yang selalu sama di tiap jalan. */
const seeded = (n = 1) => () => (n = (n * 16807) % 2147483647) / 2147483647

test('sprite: ukuran kedua lembar cocok dengan daftar animasi', () => {
  const want = [SPRITE.lebar * SPRITE.kolom, SPRITE.tinggi * SPRITE.baris]
  for (const tema of ['terang', 'gelap']) assert.deepEqual(size(`public/teemo/teemo-${tema}.png`), want)
  assert.deepEqual(size('public/teemo/intip.png'), [SPRITE.intip.lebar * SPRITE.intip.frame, SPRITE.intip.tinggi])
  for (const a of Object.values(SPRITE.anim)) {
    assert.ok(a.frame <= SPRITE.kolom && a.baris < SPRITE.baris)
    if ('angkat' in a) assert.equal(a.angkat.length, a.frame)
  }
})

test('frameAt: berulang untuk gerakan lingkar, berhenti di frame akhir untuk sekali jalan', () => {
  assert.equal(frameAt('jalan', 0), 0)
  assert.equal(frameAt('jalan', 6 * (1000 / 9) + 1), 0)
  assert.equal(frameAt('lompat', 99_999, false), 5)
})

test('Teemo tidak pernah keluar lintasan dan sempat melakukan semua gerakan', () => {
  const rnd = seeded(7)
  const seen = new Set<string>()
  let cat: Cat = START
  for (let i = 0; i < 60_000; i++) {
    cat = advance(cat, 50, calm, rnd)
    seen.add(cat.act)
    assert.ok(cat.x >= TRACK.min && cat.x <= TRACK.max, `x = ${cat.x}`)
  }
  for (const act of ['duduk', 'jalan', 'menoleh', 'main', 'regang', 'menguap', 'tidur']) assert.ok(seen.has(act), act)
})

test('lintasan yang menyempit (layar diputar) menarik Teemo kembali ke dalam', () => {
  const cat = advance({ ...START, x: 700 }, 16, { min: 0, max: 200, avoid: 100, busy: false }, seeded())
  assert.equal(cat.x, 200)
})

test('didekati saat berjalan: berhenti dan duduk, lalu tidak pergi selama masih didekati', () => {
  let cat: Cat = { ...START, act: 'jalan', x: 100, goal: 600 }
  cat = advance(cat, 16, held, seeded())
  assert.equal(cat.act, 'duduk')
  for (let i = 0; i < 2000; i++) cat = advance(cat, 50, held, seeded(i + 1))
  assert.equal(cat.x, 100)
})

test('diklik: melompat di tempat lalu duduk, juga saat sedang tidur', () => {
  let cat = poke({ ...START, act: 'tidur', x: 50, for: 9000 })
  assert.equal(cat.act, 'lompat')
  cat = advance(cat, 2000, held, seeded())
  assert.equal(cat.act, 'duduk')
  assert.equal(cat.x, 50)
})

test('dielus terus: gerakannya tidak mengulang dari awal', () => {
  let cat = pet(START)
  cat = advance(cat, 1000, held, seeded())
  const again = pet(cat)
  assert.equal(again.t, 1000)
  assert.ok(again.for > cat.for)
})

test('diangkat: mengikuti tangan, tidak lepas sendiri, dan tidak bisa disapa atau dipanggil di udara', () => {
  let cat = hold(START, 300, 400)
  assert.deepEqual([cat.act, cat.x, cat.y], ['gantung', 300, 400])
  cat = advance(cat, 1000, calm, seeded())
  cat = hold(cat, 320, 380)
  assert.deepEqual([cat.act, cat.x, cat.y, cat.t], ['gantung', 320, 380, 1000])
  for (const f of [poke, pet, (c: Cat) => runTo(c, 0)]) assert.equal(f(cat).act, 'gantung')
  assert.equal(hold(cat, 320, -50).y, 0)
  assert.equal(view(cat, 1).anim, 'gantung')
})

test('dilepas: jatuh makin cepat, mendarat, berjalan pulang ke pos, mandi, lalu duduk walau kursor di dekatnya', () => {
  let cat = drop(hold({ ...START, x: -26 }, 500, 600))
  const seen: string[] = []
  const falls: number[] = []
  for (let i = 0; i < 2000 && !(cat.act === 'duduk'); i++) {
    const before = cat.y
    cat = advance(cat, 16, { ...held, min: -26 }, seeded())
    if (cat.act === 'jatuh') falls.push(before - cat.y)
    if (seen.at(-1) !== cat.act) seen.push(cat.act)
    assert.ok(cat.y >= 0)
  }
  assert.deepEqual(seen, ['jatuh', 'mendarat', 'pulang', 'mandi', 'duduk'])
  assert.ok(falls.every((v, i) => !i || v > falls[i - 1]), 'makin cepat')
  assert.ok(falls.length * 16 > 300 && falls.length * 16 < 1200, `${falls.length * 16} ms`)
  assert.deepEqual([cat.x, cat.y], [-26, 0])
})

test('dilepas di luar lintasan: berjalan masuk dari sana, tidak berpindah tiba-tiba', () => {
  let cat = drop(hold(START, 1100, 100))
  let last = cat.x
  for (let i = 0; i < 3000 && cat.act !== 'duduk'; i++) {
    cat = advance(cat, 16, held, seeded())
    assert.ok(Math.abs(cat.x - last) < 5)
    last = cat.x
  }
  assert.equal(cat.x, TRACK.min)
})

test('dilepas tepat di pos: mendarat lalu langsung mandi', () => {
  let cat = drop(hold(START, 0, 0))
  for (let i = 0; i < 60; i++) cat = advance(cat, 16, held, seeded())
  assert.equal(cat.act, 'mandi')
})

/** Menyeret bolak-balik: `swings` ayunan selebar `width` px, tiap ayunan `ms`. */
function shake(width: number, swings: number, ms: number, vertical = false) {
  let cat = hold(START, 300, 300)
  for (let i = 0; i < swings; i++) {
    const side = i % 2 ? -1 : 1
    for (let k = 0; k <= 4; k++) {
      const d = side * (k / 4 - 0.5) * width
      cat = hold(advance(cat, ms / 5, calm, seeded()), 300 + (vertical ? 0 : d), 300 + (vertical ? d : 0))
    }
  }
  return cat
}

test('digoyang cepat: bulunya mengembang; diseret biasa, getaran kecil, atau goyangan lambat tidak', () => {
  assert.equal(shake(80, 6, 150).puff, true)
  assert.equal(shake(160, 6, 150, true).puff, true)
  assert.equal(shake(80, 1, 150).puff, false)
  assert.equal(shake(10, 12, 150).puff, false)
  assert.equal(shake(80, 8, 1200).puff, false)
})

test('bulu mengembang bertahan sampai ia mandi di pos, lalu rapi lagi', () => {
  let cat = drop(shake(80, 6, 150))
  const anims: string[] = []
  for (let i = 0; i < 3000 && cat.act !== 'duduk'; i++) {
    const { anim } = view(cat, 0)
    if (anims.at(-1) !== anim) anims.push(anim)
    cat = advance(cat, 16, held, seeded())
  }
  assert.deepEqual(anims, ['jatuh-kembang', 'jalan-kembang', 'mandi-kembang', 'mandi'])
  assert.equal(cat.puff, false)
})

test('disapa saat bulunya mengembang: kembali rapi, tidak tersangkut mengembang', () => {
  assert.equal(poke({ ...START, act: 'mandi', puff: true }).puff, false)
})

test('bebek memanggil: Teemo berlari ke tujuan walau didekati, lalu duduk di sana', () => {
  let cat = runTo({ ...START, x: 500 }, 120)
  assert.equal(cat.dir, -1)
  for (let i = 0; i < 400; i++) cat = advance(cat, 16, held, seeded())
  assert.equal(cat.x, 120)
  assert.equal(cat.act, 'duduk')
})

test('view: mata mengikuti kursor hanya saat duduk; lompatan mengangkat badan', () => {
  assert.equal(view(START, -1).anim, 'lirik-kiri')
  assert.equal(view(START, 1).anim, 'lirik-kanan')
  assert.equal(view({ ...START, act: 'tidur' }, 1).anim, 'tidur')
  assert.ok(view({ ...poke(START), t: 300 }, 0).lift > 0)
  assert.equal(view(START, 0).lift, 0)
})

test('view: sesekali berkedip saat duduk', () => {
  const anims = new Set(Array.from({ length: 100 }, (_, i) => view({ ...START, t: i * 60 }, 0).anim))
  assert.ok(anims.has('kedip') && anims.has('duduk'))
})

test('greet: petunjuk di sapaan 3 dan 4, kredit terbuka di sapaan kelima lalu hitungan kembali nol', () => {
  let n = 0
  const out = Array.from({ length: 5 }, () => {
    const g = greet(n)
    n = g.count
    return g
  })
  assert.deepEqual(out.map((g) => g.secret), [false, false, false, false, true])
  assert.equal(out[2].line, 'Mau tahu rahasia?')
  assert.equal(out[3].line, 'Sekali lagi…')
  assert.equal(n, 0)
})
