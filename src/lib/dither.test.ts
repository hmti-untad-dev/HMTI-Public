import assert from 'node:assert/strict'
import { test } from 'node:test'

import { BAND_SECONDS, TONES, bandAt, clearAround, createPalu, dimAround, fieldValues, glowMap, quantize, threshold, type FieldShape } from './dither'

const SHAPES: FieldShape[] = ['punggung', 'ombak', 'kisi', 'cahaya', 'naik', 'larut', 'kabut', 'terbit', 'lapis1', 'lapis2', 'lapis3', 'tutup']

test('threshold: selalu di antara 0 dan 1, dan tetap untuk sel yang sama', () => {
  for (let y = 0; y < 20; y++)
    for (let x = 0; x < 20; x++) {
      const t = threshold(x, y)
      assert.ok(t > 0 && t < 1)
      assert.equal(t, threshold(x, y))
    }
})

test('fieldValues: hasil sama untuk ukuran yang sama dan tidak kosong', () => {
  for (const shape of SHAPES) {
    const a = fieldValues(shape, 160, 70)
    assert.deepEqual(a, fieldValues(shape, 160, 70), shape)
    assert.ok(quantize(a, 160).some((v) => v > 0), `${shape} kosong`)
  }
})

test('quantize: nada selalu 0 sampai 6, dan progres 0 berarti kosong', () => {
  for (const shape of SHAPES) {
    const values = fieldValues(shape, 120, 60)
    assert.ok(quantize(values, 120).every((v) => v < TONES), shape)
    assert.ok(quantize(values, 120, 0).every((v) => v === 0), shape)
  }
})

test('bentuk kepala halaman habis sebelum tepi kiri', () => {
  for (const shape of ['punggung', 'ombak', 'kisi', 'cahaya'] as const) {
    const tones = quantize(fieldValues(shape, 400, 90), 400)
    for (let y = 0; y < 90; y++) for (let x = 0; x < 100; x++) assert.equal(tones[y * 400 + x], 0, `${shape} ${x},${y}`)
  }
})

test('clearAround: tidak ada titik di dalam dan tepat di sekitar kotak teks', () => {
  const w = 120
  const values = clearAround(new Float32Array(w * 60).fill(5), w, [{ x: 40, y: 20, w: 30, h: 8 }])
  const tones = quantize(values, w)
  for (let y = 19; y < 29; y++) for (let x = 39; x < 71; x++) assert.equal(tones[y * w + x], 0)
  assert.ok(tones[5 * w + 5] > 0)
})

test('createPalu: nada sah, baris teratas kosong, dan bingkai yang sama selalu sama', () => {
  for (const dark of [false, true])
    for (const [w, h] of [[125, 87], [480, 140], [854, 140]]) {
      const a = createPalu(w, h, dark)
      const first = a.frame(0).slice()
      assert.ok(first.every((v) => v < TONES))
      assert.ok(first.subarray(0, w * 2).every((v) => v === 0), 'tepi atas harus menyatu dengan footer')
      assert.deepEqual(createPalu(w, h, dark).frame(0), first)
      assert.notDeepEqual(a.frame(8).slice(), first, 'air dan kabut bergerak')
    }
})

test('createPalu: kursor hanya mengubah daerah di dekatnya', () => {
  const w = 480
  const scene = createPalu(w, 120, true)
  const base = scene.frame(0).slice()
  const near = scene.frame(0, { x: 60, y: 75, strength: 1 })
  let far = 0
  let changed = 0
  for (let i = 0; i < base.length; i++) if (near[i] !== base[i]) (i % w) > 200 ? far++ : changed++
  assert.ok(changed > 0)
  assert.equal(far, 0)
})

test('createPalu: Batu Gajah menutup tepi bawah dan tidak ikut bergerak', () => {
  for (const [w, h] of [[125, 87], [480, 140]]) {
    const scene = createPalu(w, h, true)
    const last = (h - 1) * w
    const a = scene.frame(0).slice(last)
    assert.deepEqual(scene.frame(9).slice(last), a)
    assert.ok(new Set(a).size > 2, 'batu punya sisi terang dan gelap')
  }
})

test('createPalu: nada di belakang teks paling banyak 2, juga saat disorot kursor', () => {
  const [w, h] = [480, 190]
  const box = { x: 40, y: 60, w: 120, h: 90 }
  for (const dark of [false, true]) {
    const tones = createPalu(w, h, dark, [box]).frame(2, { x: 90, y: 100, strength: 1 })
    for (let y = box.y; y < box.y + box.h; y++) for (let x = box.x; x < box.x + box.w; x++) assert.ok(tones[y * w + x] <= 2)
  }
})

test('dimAround: di belakang teks tersisa paling banyak nada 1', () => {
  const w = 120
  const tones = quantize(dimAround(new Float32Array(w * 60).fill(4), w, [{ x: 40, y: 20, w: 30, h: 8 }]), w)
  for (let y = 20; y < 28; y++) for (let x = 40; x < 70; x++) assert.ok(tones[y * w + x] <= 1)
  assert.ok(tones[0] >= 4)
})

test('glowMap: hanya nada 5 dan 6 yang berpendar', () => {
  assert.ok(glowMap(new Uint8Array(36 * 24).fill(4), 36).every((v) => v === 0))
  assert.ok(glowMap(new Uint8Array(36 * 24).fill(6), 36).every((v) => v > 0.99 && v <= 1))
})

test('glowMap: pendar merambat ke blok tetangga dan melemah menjauhi sumbernya', () => {
  // 60x60 sel = 10x10 blok; satu blok terang di (5, 5).
  const w = 60
  const tones = new Uint8Array(w * w)
  for (let y = 30; y < 36; y++) for (let x = 30; x < 36; x++) tones[y * w + x] = 6
  const map = glowMap(tones, w)
  assert.equal(map.length, 100)
  assert.ok(map[55] > map[56] && map[56] > map[57])
  assert.ok(map[56] > 0)
  assert.equal(map[58], 0)
})

test('glowMap: ukuran yang tidak habis dibagi tetap tertutup penuh', () => {
  assert.equal(glowMap(new Uint8Array(37 * 25), 37).length, 7 * 5)
})

test('bandAt: mulai dan berakhir di luar layar, jadi putarannya tidak melompat', () => {
  for (const h of [87, 190]) for (let y = 0; y < h; y++) {
    assert.equal(bandAt(y, 0, h), 0)
    assert.ok(bandAt(y, BAND_SECONDS - 1e-6, h) < 0.001)
  }
})

test('bandAt: turun pelan dari atas ke bawah', () => {
  const peak = (t: number) => {
    const row = Array.from({ length: 190 }, (_, y) => bandAt(y, t, 190))
    assert.ok(row.every((v) => v >= 0 && v <= 1))
    return row.indexOf(Math.max(...row))
  }
  assert.ok(peak(2) < peak(4) && peak(4) < peak(6))
  assert.equal(peak(2), peak(2 + BAND_SECONDS))
})

test('createPalu: pita cahaya mengubah baris yang dilewati, tetapi teks tetap aman', () => {
  const [w, h] = [480, 190]
  const box = { x: 40, y: 60, w: 120, h: 90 }
  for (const dark of [false, true]) {
    const scene = createPalu(w, h, dark, [box])
    const last = (h - 1) * w
    const still = scene.frame(0).slice(last)
    assert.notDeepEqual(scene.frame(BAND_SECONDS * 0.88).slice(last), still)
    for (let t = 0; t < BAND_SECONDS; t += 0.5) {
      const tones = scene.frame(t)
      assert.ok(tones.every((v) => v <= 6))
      for (let y = box.y; y < box.y + box.h; y++) for (let x = box.x; x < box.x + box.w; x++) assert.ok(tones[y * w + x] <= 2)
    }
  }
})

test('createPalu: pita cahaya tetap samar, tidak menyalakan pendar baru', () => {
  const [w, h] = [480, 190]
  const scene = createPalu(w, h, true)
  const bright = (t: number) => scene.frame(t).reduce((n, v) => n + (v > 4 ? 1 : 0), 0)
  const calm = bright(0)
  for (let t = 1; t < BAND_SECONDS; t++) assert.ok(bright(t) < calm * 1.25, `detik ${t}: ${bright(t)} dari ${calm}`)
})
