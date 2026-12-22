import assert from 'node:assert/strict'
import { test } from 'node:test'

import { countError, pickCensus, sortInterests, topCohort } from './census'

test('sortInterests: terbanyak dulu, seri diurut nama', () => {
  const out = sortInterests([
    { name: 'IoT', count: 3 },
    { name: 'Creative & UI/UX', count: 14 },
    { name: 'Game Development', count: 3 },
  ])
  assert.deepEqual(out.map((i) => i.name), ['Creative & UI/UX', 'Game Development', 'IoT'])
})

test('topCohort: angkatan dengan responden terbanyak, kosong = null', () => {
  assert.deepEqual(topCohort([{ year: 2023, count: 1 }, { year: 2024, count: 16 }, { year: 2025, count: 1 }]), { year: 2024, count: 16 })
  assert.equal(topCohort([]), null)
})

test('countError: menolak jumlah di atas responden', () => {
  assert.equal(countError(14, 18), true)
  assert.equal(countError(18, 18), true)
  assert.equal(countError(19, 18), 'Tidak boleh melebihi jumlah responden (18).')
  assert.equal(countError(-1, 18), 'Tidak boleh negatif.')
  assert.equal(countError(5, undefined), true)
})

test('pickCensus: tanpa tahun = terbaru, tahun tanpa sensus = null', () => {
  const list = [{ year: 2027 }, { year: 2026 }]
  assert.deepEqual(pickCensus(list), { year: 2027 })
  assert.deepEqual(pickCensus(list, '2026'), { year: 2026 })
  assert.equal(pickCensus(list, '2025'), null)
  assert.equal(pickCensus([], undefined), null)
})
