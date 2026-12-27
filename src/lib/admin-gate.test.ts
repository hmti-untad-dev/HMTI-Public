import assert from 'node:assert/strict'
import { test } from 'node:test'

import { gateDecision, gateToken, normalizeGate } from './admin-gate'

const gate = '/ruang-rahasia'
test('gerbang mati bila alamat belum diisi atau tidak layak', () => {
  for (const v of [undefined, '', '/', '/admin', '/admin/x', '/api/y', '/abc', '/dua/tingkat-panjang']) assert.equal(normalizeGate(v), null, String(v))
  assert.equal(normalizeGate('ruang-rahasia'), gate)
  assert.equal(normalizeGate(' /ruang-rahasia/ '), gate)
  assert.equal(gateDecision('/admin/login', null, false), 'pass')
})

test('admin disembunyikan tanpa cookie, termasuk ejaan yang diakali', () => {
  for (const p of ['/admin', '/admin/', '/admin/login', '/admin/collections/users', '/%61dmin/login', '/admin/x.png', '/%zz/admin'])
    assert.equal(gateDecision(p, gate, false), p === '/%zz/admin' ? 'pass' : 'hide', p)
  assert.equal(gateDecision('/admin/login', gate, true), 'pass')
})

test('alamat rahasia membuka, halaman lain lewat', () => {
  assert.equal(gateDecision(gate, gate, false), 'open')
  assert.equal(gateDecision(`${gate}/`, gate, true), 'open')
  for (const p of ['/', '/administrasi', '/api/users/me', `${gate}/x`]) assert.equal(gateDecision(p, gate, false), 'pass', p)
})

test('isi cookie bergantung pada alamat dan secret', async () => {
  const a = await gateToken(gate, 's1')
  assert.match(a, /^[0-9a-f]{64}$/)
  assert.equal(a, await gateToken(gate, 's1'))
  assert.notEqual(a, await gateToken(gate, 's2'))
  assert.notEqual(a, await gateToken('/ruang-lain-lain', 's1'))
})
