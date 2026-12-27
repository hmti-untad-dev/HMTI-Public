/**
 * Menyesuaikan hmti.db di server dengan kode Desember 2026: kolom faqs.topic, tabel faqs_rels dan
 * memberships_rels (PIC proker), teks beranda, dan FAQ.
 * Teks dan FAQ-nya sama dengan scripts/teks-beranda-2026-12.ts, tapi tanpa Payload supaya bisa jalan di hosting.
 * Bangun jadi satu berkas dengan scripts/server-db/bangun.mjs, lalu di server:
 *   node perbarui-db.mjs /alamat/hmti-data/hmti.db             -> hanya memeriksa, tidak menulis
 *   node perbarui-db.mjs /alamat/hmti-data/hmti.db --jalankan  -> mencadangkan, lalu mengubah
 * Aman diulang. Suntingan admin tidak tertimpa. Bila gagal di tengah, semua perubahan dibatalkan.
 */
import { chmodSync, existsSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

import { FAQ_BARU, FAQ_LAMA } from '../data/faq-2026-12'

/** Tabel dan kolom yang dibutuhkan kode, diisi oleh bangun.mjs dari database laptop. */
declare const SKEMA: Record<string, string[]>

const PERKENALAN = 'Rumah mahasiswa S1 Teknik Informatika UNTAD di Palu sejak 2014.'
const AJAKAN = 'Lihat program kerja kami, atau ajak kami bekerja sama.'
/** Tabel relasi hasMany bentukan Payload. Bentuknya harus persis sama dengan yang dibuat Payload di laptop. */
const ddlRels = (induk: string, target: string) => [
  `CREATE TABLE \`${induk}_rels\` (\`id\` integer PRIMARY KEY NOT NULL, \`order\` integer, \`parent_id\` integer NOT NULL, \`path\` text NOT NULL, \`${target}_id\` integer, FOREIGN KEY (\`parent_id\`) REFERENCES \`${induk}\`(\`id\`) ON UPDATE no action ON DELETE cascade, FOREIGN KEY (\`${target}_id\`) REFERENCES \`${target}\`(\`id\`) ON UPDATE no action ON DELETE cascade)`,
  ...[['order', 'order'], ['parent', 'parent_id'], ['path', 'path'], [`${target}_id`, `${target}_id`]].map(([nama, kolom]) => `CREATE INDEX \`${induk}_rels_${nama}_idx\` ON \`${induk}_rels\` (\`${kolom}\`)`),
]
/** Bagian yang boleh kurang di server, dengan perintah untuk membuatnya. */
const PERUBAHAN: Record<string, string[]> = {
  'faqs.topic': ["ALTER TABLE `faqs` ADD `topic` text DEFAULT 'himpunan'"],
  faqs_rels: ddlRels('faqs', 'services'),
  memberships_rels: ddlRels('memberships', 'programs'),
}

function selesai(pesan: string): never {
  console.error(`\nBERHENTI: ${pesan}`)
  process.exit(1)
}

const file = process.argv[2]
const jalankan = process.argv.includes('--jalankan')
if (!file || !path.isAbsolute(file) || !existsSync(file)) selesai('beri alamat lengkap hmti.db yang ada, diawali "/".')

const db = new DatabaseSync(file, { readOnly: !jalankan })
db.exec('PRAGMA busy_timeout = 15000')
const kolom = (t: string) => db.prepare(`PRAGMA table_info(\`${t}\`)`).all().map((r) => String(r.name))
const kurang = () =>
  Object.entries(SKEMA).flatMap(([t, cols]) => {
    const ada = kolom(t)
    return ada.length ? cols.filter((c) => !ada.includes(c)).map((c) => `${t}.${c}`) : [t]
  })

const utuh = db.prepare('PRAGMA integrity_check').get()?.integrity_check
if (utuh !== 'ok') selesai('database tidak lolos pemeriksaan keutuhan. Jangan lanjut.')
const awal = kurang()
const lain = awal.filter((k) => !(k in PERUBAHAN))
console.log(`Database  : utuh\nKurang    : ${awal.join(', ') || 'tidak ada'}`)
if (lain.length) selesai(`ada bagian lain yang belum ada di server (${lain.join(', ')}). Skrip ini tidak menanganinya.`)

const services = new Map(db.prepare('SELECT id, slug FROM services').all().map((r) => [String(r.slug), Number(r.id)]))
const slugHilang = [...new Set([...FAQ_BARU, ...Object.values(FAQ_LAMA)].flatMap((f) => f.services ?? []))].filter((s) => !services.has(s))
if (slugHilang.length) selesai(`layanan ini tidak ada di server: ${slugHilang.join(', ')}.`)

const faqs = db.prepare('SELECT id, question, answer FROM faqs').all().map((r) => ({ id: Number(r.id), question: String(r.question), answer: String(r.answer) }))
const baru = FAQ_BARU.filter((f) => !faqs.some((d) => d.question === f.question))
console.log(`FAQ       : ${faqs.length} di server, ${baru.length} akan ditambah`)

if (!jalankan) {
  console.log('\nHanya memeriksa, belum ada yang diubah. Tambahkan --jalankan untuk menerapkan.')
  process.exit(0)
}

const cadangan = path.join(path.dirname(file), `hmti-sebelum-update-${new Date().toISOString().replace(/[:.]/g, '-')}.db`)
db.prepare('VACUUM INTO ?').run(cadangan)
chmodSync(cadangan, 0o600)
const cek = new DatabaseSync(cadangan, { readOnly: true })
if (cek.prepare('PRAGMA integrity_check').get()?.integrity_check !== 'ok') selesai('cadangan rusak, tidak ada yang diubah.')
cek.close()
console.log(`Cadangan  : ${cadangan}`)

const kini = new Date().toISOString()
db.exec('BEGIN IMMEDIATE')
try {
  for (const k of awal) for (const q of PERUBAHAN[k]) db.exec(q)

  const tautkan = (id: number, slugs: string[] = []) =>
    slugs.forEach((slug, i) => db.prepare("INSERT INTO faqs_rels (`order`, parent_id, path, services_id) VALUES (?, ?, 'services', ?)").run(i + 1, id, services.get(slug)!))

  for (const f of faqs) {
    const jawaban = f.answer.replace(' menyertakan foto KTP/KTM,', '')
    if (jawaban !== f.answer) db.prepare('UPDATE faqs SET answer = ?, updated_at = ? WHERE id = ?').run(jawaban, kini, f.id)
    // Hanya saat kolomnya baru dibuat, supaya topik yang diatur admin sesudahnya tidak tertimpa.
    const lama = FAQ_LAMA[f.question]
    if (!lama || !awal.includes('faqs.topic')) continue
    db.prepare('UPDATE faqs SET topic = ?, updated_at = ? WHERE id = ?').run(lama.topic, kini, f.id)
    tautkan(f.id, lama.services)
  }
  for (const f of baru) {
    const { lastInsertRowid } = db
      .prepare('INSERT INTO faqs (question, answer, `order`, topic, updated_at, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(f.question, f.answer, 10 + FAQ_BARU.indexOf(f), f.topic, kini, kini)
    tautkan(Number(lastInsertRowid), f.services)
  }

  // Tiap teks hanya diganti bila masih persis versi lama.
  db.exec("UPDATE site_settings SET tagline = replace(tagline, 'mahasiswa Teknologi Informasi', 'mahasiswa S1 Teknik Informatika')")
  db.prepare('UPDATE site_settings SET hero_subheadline = ? WHERE trim(hero_subheadline) IN (?, ?)').run(
    `${PERKENALAN}\n${AJAKAN}`,
    'Himpunan Mahasiswa Teknik Informatika Universitas Tadulako.',
    `${PERKENALAN} ${AJAKAN}`,
  )
  db.exec("UPDATE site_settings SET hero_cta_href = '/kegiatan' WHERE trim(hero_cta_label) = 'Kenali Kami' AND hero_cta_href = '/tentang'")
  db.exec("UPDATE site_settings SET hero_cta_label = 'Lihat Kegiatan' WHERE trim(hero_cta_label) = 'Kenali Kami'")

  const sisa = kurang()
  if (sisa.length) throw new Error(`masih kurang: ${sisa.join(', ')}`)
  if (db.prepare('PRAGMA foreign_key_check(faqs_rels)').all().length) throw new Error('tautan FAQ ke layanan tidak cocok')
  db.exec('COMMIT')
} catch (e) {
  db.exec('ROLLBACK')
  selesai(`${e instanceof Error ? e.message : e}. Semua perubahan dibatalkan.`)
}
console.log(`Selesai   : ${db.prepare('SELECT count(*) AS n FROM faqs').get()?.n} FAQ, skema sudah sesuai.`)
