import assert from 'node:assert/strict'
import { test } from 'node:test'

import { DIVISI_LAMA, SUSUNAN } from '../../scripts/data/kepengurusan-lama'

const semua = (s: (typeof SUSUNAN)[number]) => [...s.inti.map(([, nama, a]) => [nama, a].join('|')), ...s.divisi.flatMap((d) => d.anggota.map((o) => o.join('|')))]

test('setiap periode 2014 dan 2017–2022 punya tepat satu Ketua Umum', () => {
  assert.deepEqual(
    SUSUNAN.map((s) => [s.tahun, s.inti.filter(([j]) => j === 'ketua').map(([, nama]) => nama)]),
    [
      [2014, ['Jasmin']],
      [2017, ['Angki']],
      [2018, ['Moh. Fathul Bahri']],
      [2019, ['Maulana Syamsuri']],
      [2020, ['Vahriansyah H.S']],
      [2021, ['Zanadine Sultan']],
      [2022, ['Mohammad Farid Mulyadi']],
    ],
  )
})

test('tidak ada orang yang tercatat dua kali dalam satu periode', () => {
  for (const s of SUSUNAN) assert.equal(new Set(semua(s)).size, semua(s).length, String(s.tahun))
})

test('nama tidak memuat nomor stambuk, dan angkatan masuk akal', () => {
  for (const s of SUSUNAN) for (const o of semua(s)) {
    const [nama, angkatan] = o.split('|')
    assert.doesNotMatch(nama, /\d/, o)
    if (angkatan) assert.ok(Number(angkatan) >= 2012 && Number(angkatan) < s.tahun, `${s.tahun} ${o}`)
  }
})

test('orang yang sama memakai angkatan yang sama di semua periode', () => {
  const angkatan = new Map<string, string>()
  for (const s of SUSUNAN) for (const o of semua(s)) {
    const [nama, a] = o.split('|')
    assert.equal(angkatan.get(nama) ?? a, a, nama)
    angkatan.set(nama, a)
  }
})

test('slug divisi lama unik', () => assert.equal(new Set(DIVISI_LAMA.map((d) => d.slug)).size, DIVISI_LAMA.length))
