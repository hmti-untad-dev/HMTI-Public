import assert from 'node:assert/strict'
import { test } from 'node:test'

import { httpsUrlError, otherWorks, researchSlugError, sortWorks, statusLabel, WORK_STATUSES } from './works'

test('statusLabel: nilai dikenal → label, tak dikenal → kosong', () => {
  assert.equal(statusLabel('uji-coba'), 'Uji coba')
  assert.equal(statusLabel('aktif'), 'Aktif')
  assert.equal(statusLabel('lain'), '')
  assert.equal(statusLabel(null), '')
  assert.equal(WORK_STATUSES.length, 6)
})

test('sortWorks: order kecil dulu, seri diurut nama', () => {
  const out = sortWorks([
    { name: 'SiBersih', order: 6 },
    { name: 'Kabelota', order: 3 },
    { name: 'ROA', order: 3 },
    { name: 'Tanpa urutan', order: null },
  ])
  assert.deepEqual(out.map((w) => w.name), ['Tanpa urutan', 'Kabelota', 'ROA', 'SiBersih'])
})

test('otherWorks: tanpa karya yang dibuka, maks. 3', () => {
  const list = [1, 2, 3, 4, 5].map((id) => ({ id }))
  assert.deepEqual(otherWorks(list, 2).map((w) => w.id), [1, 3, 4])
  assert.deepEqual(otherWorks([{ id: 1 }], 1), [])
})

test('httpsUrlError: kosong boleh, harus https://', () => {
  assert.equal(httpsUrlError(''), true)
  assert.equal(httpsUrlError(undefined), true)
  assert.equal(httpsUrlError('https://kabelota-bridge.com'), true)
  assert.equal(httpsUrlError('http://contoh.id'), 'Tautan harus diawali https://')
  assert.equal(httpsUrlError('javascript:alert(1)'), 'Tautan harus diawali https://')
})

test('researchSlugError: slug "karya" ditolak', () => {
  assert.equal(researchSlugError('mimbar-akbar'), true)
  assert.equal(researchSlugError('karya'), 'Slug ini dipakai halaman Karya.')
  assert.equal(researchSlugError(' Karya '), 'Slug ini dipakai halaman Karya.')
})
