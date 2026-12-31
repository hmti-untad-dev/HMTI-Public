/**
 * Menambahkan arsip HMTI ke hmti.db, di laptop maupun server: kepengurusan 2014 dan 2017–2022, album foto, kegiatan
 * 2017–2025, dan menu Referensi LPJ (tabel beserta isinya). Dibangun oleh bangun-arsip.mjs; folder media/ harus di sebelahnya.
 *   node pasang-arsip.mjs /alamat/hmti-data/hmti.db             -> hanya memeriksa, tidak menulis
 *   node pasang-arsip.mjs /alamat/hmti-data/hmti.db --jalankan  -> mencadangkan, lalu menambah
 * Hanya menambah, dicocokkan lewat slug, tahun, dan judul, jadi aman dijalankan ulang. Bila gagal di tengah, perubahan
 * database dibatalkan dan foto yang baru disalin dihapus lagi.
 */
import { randomBytes } from 'node:crypto'
import { chmodSync, constants, copyFileSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

import { POSITION_LABEL } from '../../src/lib/format'
import { periodYears } from '../../src/lib/period-years'
import { KEGIATAN, PROGRAM_BARU } from '../data/kegiatan-lama'
import { DIVISI_LAMA, type Orang, SUSUNAN } from '../data/kepengurusan-lama'

type Row = Record<string, string | number | null>
type Album = { slug: string; title: string; year: number; cover: string; photos: { file: string; caption: string }[] }
type Lpj = { jenis: string; tahun: number; judul: string; program: string | null; departemen: string | null; status: string; dijalankan: string; hasil: string | null; kendala: string | null; saran: string | null; tautan: string }
declare const ARSIP: { media: Row[]; album: Album[]; lpj: Lpj[] }

/** Sama persis dengan yang dibuat Payload dari src/collections/LpjReferences.ts. */
const SKEMA_LPJ = [
  `CREATE TABLE \`lpj_references\` (
	\`id\` integer PRIMARY KEY NOT NULL,
	\`title\` text NOT NULL,
	\`kind\` text DEFAULT 'kepengurusan' NOT NULL,
	\`period_id\` integer NOT NULL,
	\`status\` text DEFAULT 'terlaksana' NOT NULL,
	\`program_id\` integer,
	\`department_id\` integer,
	\`activity\` text,
	\`result\` text,
	\`obstacles\` text,
	\`suggestions\` text,
	\`source_url\` text,
	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (\`period_id\`) REFERENCES \`periods\`(\`id\`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (\`program_id\`) REFERENCES \`programs\`(\`id\`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (\`department_id\`) REFERENCES \`departments\`(\`id\`) ON UPDATE no action ON DELETE set null
)`,
  ...['kind:kind', 'period:period_id', 'status:status', 'program:program_id', 'department:department_id', 'updated_at:updated_at', 'created_at:created_at'].map((k) => {
    const [nama, kolom] = k.split(':')
    return `CREATE INDEX \`lpj_references_${nama}_idx\` ON \`lpj_references\` (\`${kolom}\`)`
  }),
]
const KUNCI_LPJ = ['ALTER TABLE `payload_locked_documents_rels` ADD `lpj_references_id` integer REFERENCES `lpj_references`(`id`) ON UPDATE no action ON DELETE cascade', 'CREATE INDEX `payload_locked_documents_rels_lpj_references_id_idx` ON `payload_locked_documents_rels` (`lpj_references_id`)']

function selesai(pesan: string): never {
  console.error(`\nBERHENTI: ${pesan}`)
  process.exit(1)
}

const file = process.argv[2]
const jalankan = process.argv.includes('--jalankan')
if (!file || !path.isAbsolute(file) || !existsSync(file)) selesai('beri alamat lengkap hmti.db yang ada, diawali "/".')
const folder = path.dirname(file)
const asal = path.join(path.dirname(fileURLToPath(import.meta.url)), 'media')
const tujuan = path.join(folder, 'media')
if (!existsSync(tujuan)) selesai(`folder ${tujuan} tidak ada.`)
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

const idPeriode = (tahun: number) => cariId('SELECT id FROM periods WHERE year = ?', tahun)
const idProgram = (slug: string | null) => (slug ? cariId('SELECT id FROM programs WHERE slug = ?', slug) : null)
const idAlbum = (slug?: string) => (slug ? cariId('SELECT id FROM albums WHERE slug = ?', slug) : null)
const idMedia = (nama: string) => cariId('SELECT id FROM media WHERE filename = ?', nama)

const programBaru = PROGRAM_BARU.filter((p) => idProgram(p.slug) === null)
const kegiatan = KEGIATAN.filter((k) => cariId('SELECT e.id FROM editions e JOIN programs p ON p.id = e.program_id WHERE p.slug = ? AND e.title = ?', k.program, k.judul) === null)
const adaLpj = cariId("SELECT 1 id FROM sqlite_master WHERE name = 'lpj_references'") !== null
// Paket 31 Desember 2026 pagi membuat tabel ini tanpa kolom folder (kind).
const adaFolder = !adaLpj || db.prepare('PRAGMA table_info(lpj_references)').all().some((k) => k.name === 'kind')
const adaKunci = db.prepare('PRAGMA table_info(payload_locked_documents_rels)').all().some((k) => k.name === 'lpj_references_id')
const lpj = ARSIP.lpj.filter((l) => !adaLpj || cariId('SELECT l.id FROM lpj_references l JOIN periods p ON p.id = l.period_id WHERE p.year = ? AND l.title = ?', l.tahun, l.judul) === null)

/** Foto yang belum ada di tiap album; album yang sudah lengkap tidak disentuh. */
const album = ARSIP.album
  .map((a) => ({ ...a, kurang: a.photos.filter((p) => cariId('SELECT 1 id FROM albums_photos f JOIN albums a ON a.id = f._parent_id JOIN media m ON m.id = f.image_id WHERE a.slug = ? AND m.filename = ?', a.slug, p.file) === null) }))
  .filter((a) => a.kurang.length)
const fotoDipakai = new Set(album.flatMap((a) => a.kurang.map((p) => p.file)))
const mediaBaru = ARSIP.media.filter((m) => fotoDipakai.has(String(m.filename)) && idMedia(String(m.filename)) === null)
const berkas = mediaBaru.flatMap((m) => [m.filename, m.sizes_thumbnail_filename, m.sizes_card_filename].filter(Boolean).map(String))

const slugAda = (slug: string) => cariDivisi(slug) !== null || divisiBaru.some((d) => d.slug === slug)
const tahunAda = (t: number) => idPeriode(t) !== null || susunan.some((s) => s.tahun === t)
const masalah = [
  ...[...programBaru.map((p) => p.department), ...lpj.map((l) => l.departemen)].filter((d) => d && !slugAda(d)).map((d) => `departemen ${d} tidak ada`),
  ...[...kegiatan.map((k) => k.program), ...lpj.map((l) => l.program)].filter((p) => p && idProgram(p) === null && !programBaru.some((b) => b.slug === p)).map((p) => `program ${p} tidak ada`),
  ...[...kegiatan.map((k) => k.periode), ...lpj.map((l) => l.tahun)].filter((t) => !tahunAda(t)).map((t) => `periode ${t} tidak ada`),
  ...kegiatan.filter((k) => k.album && idAlbum(k.album) === null && !album.some((a) => a.slug === k.album)).map((k) => `album ${k.album} tidak ada`),
  ...berkas.filter((f) => !existsSync(path.join(asal, f))).map((f) => `foto ${f} tidak ada di folder media/ sebelah skrip`),
  ...berkas.filter((f) => existsSync(path.join(asal, f)) && existsSync(path.join(tujuan, f)) && !readFileSync(path.join(tujuan, f)).equals(readFileSync(path.join(asal, f)))).map((f) => `berkas lain bernama ${f} sudah ada`),
]
if (masalah.length) selesai(`${[...new Set(masalah)].join('; ')}.`)

console.log(`Database  : utuh\nDitambah  : ${susunan.map((s) => `periode ${s.tahun} (${jumlah(s)} pengurus)`).join(', ') || 'tidak ada'}`)
console.log(`Divisi    : ${divisiBaru.length} baru\nOrang     : ${orangBaru.length} baru, ${orang.size - orangBaru.length} sudah ada`)
console.log(`Album     : ${album.length} dilengkapi, ${mediaBaru.length} foto baru`)
console.log(`Kegiatan  : ${kegiatan.length} kegiatan, ${programBaru.length} program baru`)
console.log(`LPJ       : ${lpj.length} referensi${adaLpj && adaKunci ? (adaFolder ? '' : ', kolom folder ditambah') : ', tabelnya dibuat'}`)
if (!jalankan) {
  console.log('\nHanya memeriksa, belum ada yang diubah. Tambahkan --jalankan untuk menerapkan.')
  process.exit(0)
}
if (!susunan.length && !album.length && !kegiatan.length && !programBaru.length && !lpj.length && adaLpj && adaKunci && adaFolder) {
  console.log('Selesai   : semuanya sudah ada.')
  process.exit(0)
}

const cadangan = path.join(folder, `hmti-sebelum-arsip-${new Date().toISOString().replace(/[:.]/g, '-')}.db`)
db.prepare('VACUUM INTO ?').run(cadangan)
chmodSync(cadangan, 0o600)
const cek = new DatabaseSync(cadangan, { readOnly: true })
if (cek.prepare('PRAGMA integrity_check').get()?.integrity_check !== 'ok') selesai('cadangan rusak, tidak ada yang diubah.')
cek.close()
console.log(`Cadangan  : ${cadangan}`)

const idBaris = () => randomBytes(12).toString('hex')
/** Teks biasa menjadi isi editor Payload (Lexical), satu paragraf per butir. */
const paragraf = (teks: string[]) => {
  const dasar = { format: '', indent: 0, version: 1 }
  const children = teks.map((text) => ({ ...dasar, type: 'paragraph', direction: 'ltr', textFormat: 0, children: [{ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }] }))
  return JSON.stringify({ root: { ...dasar, type: 'root', direction: 'ltr', children } })
}
const wita = (tanggal?: string) => (tanggal ? `${tanggal}T00:00:00.000+08:00` : null)
const disalin: string[] = []
const tambah = (tabel: string, isi: Record<string, Nilai>) => {
  const kolom = Object.keys(isi)
  return Number(db.prepare(`INSERT INTO \`${tabel}\` (${kolom.map((k) => `\`${k}\``).join(', ')}) VALUES (${kolom.map(() => '?').join(', ')})`).run(...Object.values(isi)).lastInsertRowid)
}

db.exec('BEGIN IMMEDIATE')
try {
  for (const d of divisiBaru) tambah('departments', { ...d })
  for (const [name, angkatan] of orangBaru) tambah('people', { name, angkatan })
  for (const s of susunan) {
    const period_id = tambah('periods', { label: `Kepengurusan ${periodYears(s.tahun)}`, year: s.tahun, status: 'archived', vision: s.visi ?? null })
    s.misi?.forEach((text, i) => tambah('periods_missions', { _order: i + 1, _parent_id: period_id, id: idBaris(), text }))
    const jabat = (o: Orang, position: string, order: number, department_id: number | null) => {
      const person_id = cariOrang(o)
      if (person_id === null) throw new Error(`${o[0]} tidak ditemukan`)
      // Judul sama dengan yang dibuat admin (lihat hook di src/collections/Memberships.ts).
      tambah('memberships', { person_id, period_id, department_id, position, order, title: `${o[0]} · ${POSITION_LABEL[position] ?? position} · ${s.tahun}` })
    }
    s.inti.forEach(([position, nama, a], i) => jabat([nama, a], position, i, null))
    for (const d of s.divisi) d.anggota.forEach((o, i) => jabat(o, i === 0 ? 'koordinator' : 'anggota', i, cariDivisi(d.slug)))
  }

  for (const f of berkas) {
    if (existsSync(path.join(tujuan, f))) continue
    copyFileSync(path.join(asal, f), path.join(tujuan, f), constants.COPYFILE_EXCL)
    disalin.push(f)
    chmodSync(path.join(tujuan, f), 0o644)
  }
  for (const { id: _, ...m } of mediaBaru) tambah('media', m)
  for (const a of album) {
    const id = idAlbum(a.slug) ?? tambah('albums', { title: a.title, slug: a.slug, year: a.year, cover_id: idMedia(a.cover) })
    a.photos.forEach((p, i) => {
      const image_id = idMedia(p.file)
      if (a.kurang.includes(p)) tambah('albums_photos', { _order: i + 1, _parent_id: id, id: idBaris(), image_id, caption: p.caption })
      else db.prepare('UPDATE albums_photos SET _order = ?, caption = ? WHERE _parent_id = ? AND image_id = ?').run(i + 1, p.caption, id, image_id)
    })
  }

  for (const { department, ...p } of programBaru) tambah('programs', { ...p, department_id: cariDivisi(department) })
  for (const k of kegiatan) {
    const album_id = idAlbum(k.album)
    const id = tambah('editions', {
      title: k.judul,
      program_id: idProgram(k.program),
      period_id: idPeriode(k.periode),
      status: 'selesai',
      start_date: wita(k.mulai),
      end_date: wita(k.selesai),
      location: k.tempat ?? null,
      theme: k.tema ?? null,
      description: paragraf(k.uraian),
      album_id,
      cover_id: album_id && cariId('SELECT cover_id id FROM albums WHERE id = ? AND cover_id IS NOT NULL', album_id),
    })
    const baris = (tabel: string, isi: Row[]) => isi.forEach((r, i) => tambah(tabel, { _order: i + 1, _parent_id: id, id: idBaris(), ...r }))
    baris('editions_stats', (k.angka ?? []).map(([value, label]) => ({ value, label })))
    baris('editions_timeline', (k.rangkaian ?? []).map((r) => ({ name: r.nama, date: r.waktu ?? null, place: r.tempat ?? null, detail: r.isi ?? null })))
    baris('editions_winners', (k.pemenang ?? []).map(([competition, rank, entrant]) => ({ competition, rank, entrant })))
  }

  if (!adaLpj) for (const q of SKEMA_LPJ) db.exec(q)
  if (!adaFolder) {
    db.exec("ALTER TABLE `lpj_references` ADD `kind` text DEFAULT 'kepengurusan' NOT NULL")
    db.exec('CREATE INDEX `lpj_references_kind_idx` ON `lpj_references` (`kind`)')
    for (const l of ARSIP.lpj) db.prepare('UPDATE lpj_references SET kind = ? WHERE title = ? AND period_id = ?').run(l.jenis, l.judul, idPeriode(l.tahun))
  }
  if (!adaKunci) for (const q of KUNCI_LPJ) db.exec(q)
  for (const l of lpj) {
    tambah('lpj_references', { title: l.judul, kind: l.jenis, period_id: idPeriode(l.tahun), status: l.status, program_id: idProgram(l.program), department_id: l.departemen ? cariDivisi(l.departemen) : null, activity: l.dijalankan, result: l.hasil, obstacles: l.kendala, suggestions: l.saran, source_url: l.tautan })
  }

  if (db.prepare('PRAGMA foreign_key_check').all().length) throw new Error('ada tautan data yang tidak cocok')
  db.exec('COMMIT')
} catch (e) {
  db.exec('ROLLBACK')
  for (const f of disalin) rmSync(path.join(tujuan, f), { force: true })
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
console.log('Selesai   : arsip sudah masuk.')
