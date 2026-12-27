import assert from 'node:assert/strict'
import { test } from 'node:test'

import { MEMBER_STATUS, groupOf, inRegistryTab, pageWindow, summarizeByYear } from './member-registry'

test('kelompok status sama dengan tab yang menampungnya', () => {
  for (const { value } of MEMBER_STATUS) {
    const row = { id: 1, name: 'A', stambuk: 'F551 24 001', prodi: 'ti' as const, angkatan: 2024, status: value }
    assert.ok(inRegistryTab(row, groupOf(value), new Map()), value)
  }
})

test('ringkasan per angkatan: urut, angkatan kosong tetap ada, jumlah kelompok = total', () => {
  const rows = [
    { angkatan: 2024, status: 'muda' as const },
    { angkatan: 2024, status: 'keluar' as const },
    { angkatan: 2016, status: 'purna' as const },
  ]
  const out = summarizeByYear(rows, [2024, 2020, 2016])
  assert.deepEqual(out.map((y) => [y.angkatan, y.total, y['belum-alumni'], y.alumni, y.keluar]), [
    [2016, 1, 0, 1, 0],
    [2020, 0, 0, 0, 0],
    [2024, 2, 1, 0, 1],
  ])
})

test('nomor halaman diringkas di sekitar halaman aktif', () => {
  assert.deepEqual(pageWindow(1, 1), [1])
  assert.deepEqual(pageWindow(3, 5), [1, 2, 3, 4, 5])
  assert.deepEqual(pageWindow(1, 23), [1, 2, null, 23])
  assert.deepEqual(pageWindow(12, 23), [1, null, 11, 12, 13, null, 23])
  assert.deepEqual(pageWindow(4, 23), [1, 2, 3, 4, 5, null, 23])
})
