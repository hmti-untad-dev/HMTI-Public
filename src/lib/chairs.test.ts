import assert from 'node:assert/strict'
import { test } from 'node:test'

import { chairSlots } from './chairs'

test('setiap tahun dapat kartu, yang belum ada datanya null', () => {
  const s = chairSlots([{ year: 2016, name: 'A' }, { year: 2018, name: 'B' }], 2014, 2018)
  assert.deepEqual(s.map((x) => [x.year, x.chair?.name ?? null]), [[2014, null], [2015, null], [2016, 'A'], [2017, null], [2018, 'B']])
})

test('dua ketua di tahun yang sama tetap tampil keduanya', () => {
  assert.deepEqual(chairSlots([{ year: 2020, name: 'A' }, { year: 2020, name: 'B' }], 2020, 2020).map((x) => x.chair?.name), ['A', 'B'])
})

test('data di luar rentang tidak hilang', () => {
  assert.deepEqual(chairSlots([{ year: 2013 }, { year: 2016 }], 2014, 2015).map((x) => x.year), [2013, 2014, 2015, 2016])
})
