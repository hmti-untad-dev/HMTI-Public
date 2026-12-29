import assert from 'node:assert/strict'
import { test } from 'node:test'

import { buildReminder, weekOf } from './proker-reminder'

const today = '2026-12-30'

test('minggu dimulai hari Senin, termasuk saat ganti tahun', () => {
  assert.equal(weekOf('2026-12-28'), '2026-12-28')
  assert.equal(weekOf('2027-01-03'), '2026-12-28')
  assert.equal(weekOf('2027-01-04'), '2027-01-04')
})

test('hanya proker yang lewat tanggal dan belum diperbarui yang masuk email', () => {
  const mail = buildReminder(
    [
      { title: 'Mubes', status: 'rencana', start: '2026-12-19', end: '2026-12-21' },
      { title: 'Medsos', status: 'berjalan', start: '2026-07-01', end: '2026-12-20' },
      { title: 'Dies', status: 'selesai', start: '2026-03-08', end: '2026-08-22' },
      { title: 'Lomba', status: 'ditunda', start: '2026-10-24', end: null },
      { title: 'Rapat', status: 'berjalan', start: '2026-12-19', end: '2027-01-15' },
      { title: 'Tanpa tanggal', status: 'rencana', start: null, end: null },
    ],
    today,
  )
  assert.match(mail!.subject, /^\[Situs HMTI\] 2 program kerja/)
  assert.ok(mail!.text.indexOf('Medsos') < mail!.text.indexOf('Mubes'))
  assert.match(mail!.text, /Mubes: berakhir 21 Desember 2026, masih "Rencana"/)
  for (const t of ['Dies', 'Lomba', 'Rapat', 'Tanpa tanggal']) assert.ok(!mail!.text.includes(t))
})

test('tidak ada email bila semua status sudah benar', () => {
  assert.equal(buildReminder([{ title: 'Dies', status: 'selesai', start: '2026-03-08', end: null }], today), null)
})
