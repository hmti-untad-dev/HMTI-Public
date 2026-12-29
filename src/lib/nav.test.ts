import assert from 'node:assert/strict'
import { test } from 'node:test'

import { NAV_GROUPS, isNavActive } from './nav'

const active = (path: string) => NAV_GROUPS.filter((g) => isNavActive(g, path)).map((g) => g.label)

test('tepat satu menu aktif, yang paling spesifik menang', () => {
  assert.deepEqual(active('/galeri/prestasi'), ['Inovasi'])
  assert.deepEqual(active('/galeri/mitra'), ['Galeri'])
  assert.deepEqual(active('/riset/karya/roa'), ['Inovasi'])
  assert.deepEqual(active('/berita/x'), ['Kegiatan'])
  assert.deepEqual(active('/'), [])
})
