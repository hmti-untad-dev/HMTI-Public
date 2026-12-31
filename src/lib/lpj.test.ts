import assert from 'node:assert/strict'
import { test } from 'node:test'

import { countStatus, groupBy, highlight, lines, type LpjNote, mainSource, matchesNote, safeUrl } from './lpj'

const note = (isi: Partial<LpjNote>): LpjNote => ({ id: 1, title: 'Algomatik VII', kind: 'kepengurusan', year: 2021, status: 'terlaksana', program: { id: 6, name: 'ALGOMATIK' }, department: 'Intelektual', activity: '', result: '', obstacles: 'Izin dosen sulit.\nMakan malam terlambat.', suggestions: '', sourceUrl: null, ...isi })

test('pencarian membaca semua bagian dan mewajibkan semua kata', () => {
  assert.equal(matchesNote(note({}), 'izin DOSEN'), true)
  assert.equal(matchesNote(note({}), 'algomatik 2021'), true)
  assert.equal(matchesNote(note({}), 'izin sponsor'), false)
})

test('sorotan tidak mengubah teks, juga untuk tanda khusus', () => {
  for (const q of ['dosen', 'sulit. izin', '(', 'c++ izin', '']) assert.equal(highlight('Izin dosen sulit.', q).map((p) => p.text).join(''), 'Izin dosen sulit.')
  assert.deepEqual(highlight('Izin dosen', 'dosen'), [{ text: 'Izin ', hit: false }, { text: 'dosen', hit: true }])
})

test('daftar, hitungan status, kelompok, dan berkas induk', () => {
  assert.deepEqual(lines(' a \n\nb'), ['a', 'b'])
  const notes = [note({ sourceUrl: 'https://a' }), note({ sourceUrl: 'https://b', status: 'tidak' }), note({ sourceUrl: 'https://b', department: null })]
  assert.deepEqual(countStatus(notes).map((s) => s.count), [2, 0, 1])
  assert.equal(mainSource(notes), 'https://b')
  assert.equal(mainSource([]), null)
  assert.deepEqual(groupBy(notes, (n) => n.department).map((g) => g.notes.length), [2, 1])
})

test('hanya tautan https yang dibuka', () => {
  assert.equal(safeUrl('javascript:alert(1)'), null)
  assert.equal(safeUrl('https://docs.google.com/x'), 'https://docs.google.com/x')
})
