import assert from 'node:assert/strict'
import { test } from 'node:test'

import { backDelta, breadcrumbs, parentPath } from './back'

test('parentPath naik satu tingkat', () => {
  assert.equal(parentPath('/riset/karya/sibersih'), '/riset/karya')
  assert.equal(parentPath('/kegiatan/ifest/2026/'), '/kegiatan/ifest')
  assert.equal(parentPath('/galeri'), '/')
  assert.equal(parentPath('/'), '/')
})

test('backDelta mencari halaman sebelumnya yang benar-benar berbeda', () => {
  const o = 'https://x.id'
  assert.equal(backDelta([`${o}/`, `${o}/galeri`], 1), -1)
  // Pindah jangkar atau tahun di halaman yang sama tidak dihitung.
  assert.equal(backDelta([`${o}/`, `${o}/galeri`, `${o}/galeri?tahun=2025`, `${o}/galeri#a`], 3), -3)
  // Dibuka langsung: tidak ada halaman sebelumnya.
  assert.equal(backDelta([`${o}/galeri`], 0), 0)
  assert.equal(backDelta([`${o}/galeri`, `${o}/galeri?tahun=2025`], 1), 0)
  // Riwayat maju tidak ikut dibaca.
  assert.equal(backDelta([`${o}/galeri`, `${o}/`], 0), 0)
  assert.equal(backDelta([null, `${o}/galeri`], 1), 0)
})

test('breadcrumbs memakai nama menu dan judul halaman', () => {
  assert.deepEqual(breadcrumbs('/riset/karya/roa', 'ROA'), [
    { path: '/', name: 'Beranda' },
    { path: '/riset', name: 'Riset' },
    { path: '/riset/karya', name: 'Karya' },
    { path: '/riset/karya/roa', name: 'ROA' },
  ])
  assert.equal(breadcrumbs('/kegiatan/penalaran-keilmuan/2026', 'X')[2].name, 'Penalaran keilmuan')
})
