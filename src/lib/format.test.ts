import assert from 'node:assert/strict'
import { test } from 'node:test'

import { programNames, roleLabel } from './format'

test('PIC proker menggantikan sebutan Anggota, jabatan lain tidak terpengaruh', () => {
  assert.equal(roleLabel('anggota', 'Humas'), 'Anggota')
  assert.equal(roleLabel('anggota', 'Humas', ['I-Fest']), 'PIC I-Fest')
  assert.equal(roleLabel('anggota', null, ['I-Fest', 'PenMas']), 'PIC I-Fest dan PenMas')
  assert.equal(roleLabel('koordinator', 'Humas', ['I-Fest']), 'Koordinator Humas')
  assert.equal(roleLabel('ketua', null, ['I-Fest']), 'Ketua Umum')
})

test('nama proker: singkatan bila ada, relasi yang belum dimuat dilewati', () => {
  assert.deepEqual(programNames([{ name: 'Informatics Festival', shortName: 'I-Fest' }, { name: 'Koperasi', shortName: null }, 7]), ['I-Fest', 'Koperasi'])
  assert.deepEqual(programNames(null), [])
})
