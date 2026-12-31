import assert from 'node:assert/strict'
import { test } from 'node:test'

import { LpjReferences } from '../collections/LpjReferences'
import { ADMIN_HELP } from '../content/admin-help'
import { isPrivateSlug } from './private-slugs'

type Aksi = 'read' | 'create' | 'update' | 'delete'
const boleh = (aksi: Aksi, user: unknown) => LpjReferences.access![aksi]!({ req: { user } } as never)

test('tanpa login, Referensi LPJ tidak bisa dibaca atau diubah', () => {
  for (const aksi of ['read', 'create', 'update', 'delete'] as const) assert.equal(boleh(aksi, null), false, aksi)
})

test('semua pengurus bisa membaca, hanya sekretaris dan superadmin yang bisa mengubah', () => {
  for (const role of ['humas', 'inventaris', 'bisnis', 'bendahara', 'ketua', 'pengawas']) {
    assert.equal(boleh('read', { roles: [role] }), true, role)
    for (const aksi of ['create', 'update', 'delete'] as const) assert.equal(boleh(aksi, { roles: [role] }), false, `${role} ${aksi}`)
  }
  for (const role of ['sekretaris', 'superadmin']) assert.equal(boleh('update', { roles: [role] }), true, role)
})

test('Referensi LPJ tidak menyentuh cache situs dan punya panduan admin', () => {
  assert.equal(isPrivateSlug('lpj-references'), true)
  assert.ok(ADMIN_HELP['lpj-references'])
})
