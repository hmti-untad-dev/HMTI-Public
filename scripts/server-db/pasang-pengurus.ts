/**
 * Menambahkan kepengurusan 2014 dan 2017 (scripts/data/kepengurusan-2014-2017.ts) ke hmti.db, di laptop maupun server.
 * Hanya menambah: periode yang tahunnya sudah ada dilewati utuh, dan orang yang sudah ada (nama dan angkatan sama) dipakai ulang.
 *   npx esbuild scripts/server-db/pasang-pengurus.ts --bundle --platform=node --format=esm --target=node22 --charset=utf8 --outfile=pasang-pengurus.mjs
 *   node pasang-pengurus.mjs /alamat/hmti-data/hmti.db             -> hanya memeriksa, tidak menulis
 *   node pasang-pengurus.mjs /alamat/hmti-data/hmti.db --jalankan  -> mencadangkan, lalu menambah
 */
import { chmodSync, existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

import { POSITION_LABEL } from '../../src/lib/format'
import { periodYears } from '../../src/lib/period-years'
import { DIVISI_LAMA, type Orang, SUSUNAN } from '../data/kepengurusan-2014-2017'

function selesai(pesan: string): never {
  console.error(`\nBERHENTI: ${pesan}`)
  process.exit(1)
}

const file = process.argv[2]
const jalankan = process.argv.includes('--jalankan')
if (!file || !path.isAbsolute(file) || !existsSync(file)) selesai('beri alamat lengkap hmti.db yang ada, diawali "/".')
const folder = path.dirname(file)
const db = new DatabaseSync(file, { readOnly: !jalankan })
db.exec('PRAGMA busy_timeout = 15000')
if (db.prepare('PRAGMA integrity_check').get()?.integrity_check !== 'ok') selesai('database tidak lolos pemeriksaan keutuhan. Jangan lanjut.')

type Nilai = string | number | null
const cariId = (q: string, ...p: Nilai[]) => {
  const id = db.prepare(q).get(...p)?.id
  return id === undefined ? null : Number(id)
}
const cariOrang = ([nama, angkatan]: Orang) => cariId('SELECT id FROM people WHERE name = ? AND angkatan IS ? ORDER BY id', nama, angkatan)
const cariDivisi = (slug: string) => cariId('SELECT id FROM departments WHERE slug = ?', slug)

const susunan = SUSUNAN.filter((s) => cariId('SELECT id FROM periods WHERE year = ?', s.tahun) === null)
const slugDipakai = new Set(susunan.flatMap((s) => s.divisi.map((d) => d.slug)))
const divisiBaru = DIVISI_LAMA.filter((d) => slugDipakai.has(d.slug) && cariDivisi(d.slug) === null)
const tanpaDivisi = [...slugDipakai].filter((slug) => cariDivisi(slug) === null && !divisiBaru.some((d) => d.slug === slug))
if (tanpaDivisi.length) selesai(`departemen ini tidak ada di database: ${tanpaDivisi.join(', ')}.`)

const orang = new Map<string, Orang>()
for (const s of susunan) for (const o of [...s.inti.map(([, nama, a]): Orang => [nama, a]), ...s.divisi.flatMap((d) => d.anggota)]) orang.set(o.join('|'), o)
const orangBaru = [...orang.values()].filter((o) => cariOrang(o) === null)
const jumlah = (s: (typeof SUSUNAN)[number]) => s.inti.length + s.divisi.reduce((n, d) => n + d.anggota.length, 0)

console.log(`Database  : utuh\nDitambah  : ${susunan.map((s) => `periode ${s.tahun} (${jumlah(s)} pengurus)`).join(', ') || 'tidak ada'}`)
console.log(`Divisi    : ${divisiBaru.length} baru\nOrang     : ${orangBaru.length} baru, ${orang.size - orangBaru.length} sudah ada`)
if (!jalankan) {
  console.log('\nHanya memeriksa, belum ada yang diubah. Tambahkan --jalankan untuk menerapkan.')
  process.exit(0)
}
if (!susunan.length) {
  console.log('Selesai   : semuanya sudah ada.')
  process.exit(0)
}

const cadangan = path.join(folder, `hmti-sebelum-pengurus-${new Date().toISOString().replace(/[:.]/g, '-')}.db`)
db.prepare('VACUUM INTO ?').run(cadangan)
chmodSync(cadangan, 0o600)
const cek = new DatabaseSync(cadangan, { readOnly: true })
if (cek.prepare('PRAGMA integrity_check').get()?.integrity_check !== 'ok') selesai('cadangan rusak, tidak ada yang diubah.')
cek.close()
console.log(`Cadangan  : ${cadangan}`)

const tambah = (tabel: string, isi: Record<string, Nilai>) => {
  const kolom = Object.keys(isi)
  return Number(db.prepare(`INSERT INTO \`${tabel}\` (${kolom.map((k) => `\`${k}\``).join(', ')}) VALUES (${kolom.map(() => '?').join(', ')})`).run(...Object.values(isi)).lastInsertRowid)
}

db.exec('BEGIN IMMEDIATE')
try {
  for (const d of divisiBaru) tambah('departments', { ...d })
  for (const [name, angkatan] of orangBaru) tambah('people', { name, angkatan })
  for (const s of susunan) {
    const period_id = tambah('periods', { label: `Kepengurusan ${periodYears(s.tahun)}`, year: s.tahun, status: 'archived' })
    const jabat = (o: Orang, position: string, order: number, department_id: number | null) => {
      const person_id = cariOrang(o)
      if (person_id === null) throw new Error(`${o[0]} tidak ditemukan`)
      // Judul sama dengan yang dibuat admin (lihat hook di src/collections/Memberships.ts).
      tambah('memberships', { person_id, period_id, department_id, position, order, title: `${o[0]} · ${POSITION_LABEL[position] ?? position} · ${s.tahun}` })
    }
    s.inti.forEach(([position, nama, a], i) => jabat([nama, a], position, i, null))
    for (const d of s.divisi) d.anggota.forEach((o, i) => jabat(o, i === 0 ? 'koordinator' : 'anggota', i, cariDivisi(d.slug)))
  }
  if (db.prepare('PRAGMA foreign_key_check').all().length) throw new Error('ada tautan data yang tidak cocok')
  db.exec('COMMIT')
} catch (e) {
  db.exec('ROLLBACK')
  selesai(`${e instanceof Error ? e.message : e}. Semua perubahan dibatalkan.`)
}

// Beri tahu situs bahwa salinan halamannya basi (lihat cache-handler.cjs). Di laptop catatannya ada di .next, bukan di sini.
if (!existsSync(path.join(folder, 'package.json'))) {
  const catatan = path.join(folder, 'cache-tags.json')
  const kini = Date.now()
  let lama = {}
  try {
    lama = JSON.parse(readFileSync(catatan, 'utf8'))
  } catch {}
  writeFileSync(`${catatan}.tmp`, JSON.stringify({ ...lama, cms: { stale: kini, expired: kini }, '_N_T_/layout': { expired: kini } }))
  renameSync(`${catatan}.tmp`, catatan)
}
console.log('Selesai   : kepengurusan sudah masuk.')
