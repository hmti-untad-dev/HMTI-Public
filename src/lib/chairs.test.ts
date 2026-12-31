import assert from 'node:assert/strict'
import { test } from 'node:test'

import { chairSlots, messageOf } from './chairs'
import { periodYears } from './period-years'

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

test('periode pertama 2014–2015 satu kartu, tanpa kartu kosong 2015', () => {
  assert.deepEqual(chairSlots([{ year: 2014 }, { year: 2016 }], 2014, 2017).map((x) => x.year), [2014, 2016, 2017])
  assert.equal(periodYears(2014), '2014–2015')
  assert.equal(periodYears(2016), '2016')
})

test('pesan menempel ke Ketua Umum yang namanya sama, tanpa peduli tanda baca', () => {
  const msgs = [{ authorName: 'abd tasrief s  saud', quote: 'A' }, { authorName: 'Jasmin', quote: 'B' }]
  assert.equal(messageOf('Abd. Tasrief S. Saud', msgs)?.quote, 'A')
  assert.equal(messageOf('Jasmin', msgs)?.quote, 'B')
  assert.equal(messageOf('Jasmi', msgs), undefined)
  assert.equal(messageOf('', [{ authorName: ' ' }]), undefined)
})
