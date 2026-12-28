/**
 * Menambahkan Karya, Sensus, dan Prestasi ke hmti.db di server, beserta gambarnya. Hanya menambah: data yang sudah ada
 * (slug, tahun, atau judul yang sama) tidak disentuh. Dibangun oleh bangun-isi.mjs; folder media/ harus di sebelahnya.
 *   node pasang-isi.mjs /alamat/hmti-data/hmti.db             -> hanya memeriksa, tidak menulis
 *   node pasang-isi.mjs /alamat/hmti-data/hmti.db --jalankan  -> mencadangkan, lalu menambah
 * Bila gagal di tengah, perubahan database dibatalkan dan gambar yang baru disalin dihapus lagi.
 */
import { chmodSync, constants, copyFileSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

type Row = Record<string, string | number | null>
type Dok = { row: Row; anak: Record<string, Row[]>; versi: Row; anakVersi: Record<string, Row[]> }
declare const ISI: { media: Row[]; karya: Dok[]; sensus: Dok[]; prestasi: Row[] }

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

const berkas = (m: Row) => [m.filename, m.sizes_thumbnail_filename, m.sizes_card_filename].filter(Boolean).map(String)
const ada = (q: string, ...p: (string | number | null)[]) => Boolean(db.prepare(q).get(...p))

// Tiap kolom yang akan diisi harus ada di server.
const contoh: [string, Row | undefined][] = [
  ['media', ISI.media[0]],
  ['achievements', ISI.prestasi[0]],
  ...(['works', 'censuses'] as const).flatMap((t): [string, Row | undefined][] => {
    const dok = t === 'works' ? ISI.karya : ISI.sensus
    return [[t, dok[0]?.row], [`_${t}_v`, dok[0]?.versi], ...Object.keys(dok[0]?.anak ?? {}).flatMap((a): [string, Row | undefined][] => [[`${t}_${a}`, dok.flatMap((d) => d.anak[a])[0]], [`_${t}_v_version_${a}`, dok.flatMap((d) => d.anakVersi[a])[0]]])]
  }),
]
const kurang = contoh.flatMap(([t, row]) => {
  const kolom = new Set(db.prepare(`PRAGMA table_info(\`${t}\`)`).all().map((r) => r.name))
  return Object.keys(row ?? {}).filter((k) => !kolom.has(k)).map((k) => `${t}.${k}`)
})
if (kurang.length) selesai(`bagian ini belum ada di server: ${kurang.join(', ')}.`)

const karya = ISI.karya.filter((d) => !ada('SELECT 1 FROM works WHERE slug = ?', d.row.slug))
const sensus = ISI.sensus.filter((d) => !ada('SELECT 1 FROM censuses WHERE year = ?', d.row.year))
const prestasi = ISI.prestasi.filter((p) => !ada('SELECT 1 FROM achievements WHERE title = ? AND year = ? AND rank IS ?', p.title, p.year, p.rank))
const dipakai = new Set([...karya.flatMap((d) => [d.row.cover_id, ...d.anak.gallery.map((g) => g.image_id)]), ...prestasi.map((p) => p.proof_id)])
const media = ISI.media.filter((m) => dipakai.has(m.id))
const mediaBaru = media.filter((m) => !ada('SELECT 1 FROM media WHERE filename = ?', m.filename))
const hilang = mediaBaru.flatMap(berkas).filter((f) => !existsSync(path.join(asal, f)))
if (hilang.length) selesai(`gambar ini tidak ada di folder media/ sebelah skrip: ${hilang.join(', ')}.`)
const bentrok = mediaBaru.flatMap(berkas).filter((f) => existsSync(path.join(tujuan, f)) && !readFileSync(path.join(tujuan, f)).equals(readFileSync(path.join(asal, f))))
if (bentrok.length) selesai(`di server sudah ada berkas lain dengan nama yang sama: ${bentrok.join(', ')}.`)

console.log(`Database  : utuh\nDitambah  : ${karya.length} karya, ${sensus.length} sensus, ${prestasi.length} prestasi, ${mediaBaru.length} gambar`)
if (!jalankan) {
  console.log('\nHanya memeriksa, belum ada yang diubah. Tambahkan --jalankan untuk menerapkan.')
  process.exit(0)
}
if (!karya.length && !sensus.length && !prestasi.length) {
  console.log('Selesai   : semuanya sudah ada.')
  process.exit(0)
}

const cadangan = path.join(folder, `hmti-sebelum-isi-${new Date().toISOString().replace(/[:.]/g, '-')}.db`)
db.prepare('VACUUM INTO ?').run(cadangan)
chmodSync(cadangan, 0o600)
const cek = new DatabaseSync(cadangan, { readOnly: true })
if (cek.prepare('PRAGMA integrity_check').get()?.integrity_check !== 'ok') selesai('cadangan rusak, tidak ada yang diubah.')
cek.close()
console.log(`Cadangan  : ${cadangan}`)

const disalin: string[] = []
/** Tambah satu baris; id lama dibuang supaya server memberi nomornya sendiri. */
const tambah = (tabel: string, { id: _, ...row }: Row, ganti: Row = {}) => {
  const isi = { ...row, ...ganti }
  const kolom = Object.keys(isi)
  return Number(db.prepare(`INSERT INTO \`${tabel}\` (${kolom.map((k) => `\`${k}\``).join(', ')}) VALUES (${kolom.map(() => '?').join(', ')})`).run(...Object.values(isi)).lastInsertRowid)
}

const tanpaGambar = (id: Row[string]): never => {
  throw new Error(`gambar ${id} tidak ditemukan`)
}

db.exec('BEGIN IMMEDIATE')
try {
  for (const f of mediaBaru.flatMap(berkas)) {
    if (existsSync(path.join(tujuan, f))) continue
    copyFileSync(path.join(asal, f), path.join(tujuan, f), constants.COPYFILE_EXCL)
    disalin.push(f)
    chmodSync(path.join(tujuan, f), 0o644)
  }
  for (const m of mediaBaru) tambah('media', m)
  const idMedia = new Map(media.map((m) => [m.id, Number(db.prepare('SELECT id FROM media WHERE filename = ?').get(m.filename)!.id)]))
  const gambar = (id: Row[string]) => (id === null ? null : (idMedia.get(id) ?? tanpaGambar(id)))

  const dokumen = (tabel: string, { row, anak, versi, anakVersi }: Dok) => {
    const id = tambah(tabel, row, 'cover_id' in row ? { cover_id: gambar(row.cover_id) } : {})
    const idVersi = tambah(`_${tabel}_v`, versi, { parent_id: id, ...('version_cover_id' in versi ? { version_cover_id: gambar(versi.version_cover_id) } : {}) })
    const foto = (r: Row): Row => ('image_id' in r ? { image_id: gambar(r.image_id) } : {})
    // Isi array di dokumen utama memakai id teks acak, jadi id-nya ikut dibawa; di versi nomornya dari server.
    for (const [a, rows] of Object.entries(anak)) for (const r of rows) tambah(`${tabel}_${a}`, r, { id: r.id, _parent_id: id, ...foto(r) })
    for (const [a, rows] of Object.entries(anakVersi)) for (const r of rows) tambah(`_${tabel}_v_version_${a}`, r, { _parent_id: idVersi, ...foto(r) })
  }
  for (const d of karya) dokumen('works', d)
  for (const d of sensus) dokumen('censuses', d)
  for (const p of prestasi) tambah('achievements', p, { proof_id: gambar(p.proof_id) })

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
console.log('Selesai   : isi baru sudah masuk.')
