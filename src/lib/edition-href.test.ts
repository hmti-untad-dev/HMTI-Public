import assert from 'node:assert/strict'
import { test } from 'node:test'

import { KEGIATAN, PROGRAM_BARU } from '../../scripts/data/kegiatan-lama'
import { editionHrefs } from './edition-href'

const algomatik = { id: 6, slug: 'algomatik' }

test('edisi tunggal memakai tahunnya, dua edisi setahun tidak saling menutupi', () => {
  const hrefs = editionHrefs([
    { id: 20, startDate: '2023-06-23T00:00:00.000+08:00', program: algomatik },
    { id: 21, startDate: '2023-11-10T00:00:00.000+08:00', program: algomatik },
    { id: 22, startDate: '2022-06-24T00:00:00.000+08:00', program: algomatik },
    { id: 23, startDate: '2023-03-01T00:00:00.000+08:00', program: { id: 3, slug: 'dies' } },
  ])
  assert.equal(hrefs.get(21), '/kegiatan/algomatik/2023')
  assert.equal(hrefs.get(20), '/kegiatan/algomatik/2023-20')
  assert.equal(hrefs.get(22), '/kegiatan/algomatik/2022')
  assert.equal(hrefs.get(23), '/kegiatan/dies/2023')
})

test('tahun dihitung menurut WITA, dan edisi tanpa tanggal memakai tahun periodenya', () => {
  const hrefs = editionHrefs([
    { id: 1, startDate: '2025-12-31T16:00:00.000Z', program: algomatik },
    { id: 2, startDate: null, period: { year: 2018 }, program: algomatik },
  ])
  assert.equal(hrefs.get(1), '/kegiatan/algomatik/2026')
  assert.equal(hrefs.get(2), '/kegiatan/algomatik/2018')
})

test('kegiatan lama: judul unik per program, tanggal berurutan, dan tidak memuat data pribadi atau dana', () => {
  const kunci = KEGIATAN.map((k) => `${k.program}|${k.judul}`)
  assert.equal(new Set(kunci).size, kunci.length)
  for (const k of KEGIATAN) {
    if (k.selesai) assert.ok(k.mulai && k.mulai < k.selesai, k.judul)
    if (k.mulai) assert.ok([k.periode, k.periode + 1].includes(Number(k.mulai.slice(0, 4))), k.judul)
  }
  assert.doesNotMatch(JSON.stringify([KEGIATAN, PROGRAM_BARU]), /[FE] ?55\d|Rp ?\d|https?:|google|@/)
})
