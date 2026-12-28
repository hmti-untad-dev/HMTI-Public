/**
 * Mengemas Karya, Sensus, dan Prestasi dari hmti.db beserta gambarnya, untuk dipasang di server dengan pasang-isi.
 * Jalankan dari folder yang berisi hmti.db dan media/: node scripts/server-db/bangun-isi.mjs <folder-hasil>
 */
import { cpSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

import { build } from 'esbuild'

const out = process.argv[2]
if (!out) throw new Error('Sebutkan folder hasilnya.')
const db = new DatabaseSync('hmti.db', { readOnly: true })
const all = (q, ...p) => db.prepare(q).all(...p).map((r) => ({ ...r }))

/** Satu dokumen berversi: baris utama, isi array-nya, dan versi terbarunya (dipakai daftar di admin). */
const berversi = (tabel, anak) =>
  all(`SELECT * FROM ${tabel} WHERE _status = 'published'`).map((row) => {
    const [versi] = all(`SELECT * FROM _${tabel}_v WHERE parent_id = ? AND latest = 1`, row.id)
    if (!versi) throw new Error(`${tabel} ${row.id} tidak punya versi terbaru`)
    const isi = (awalan, id) => Object.fromEntries(anak.map((a) => [a, all(`SELECT * FROM ${awalan}_${a} WHERE _parent_id = ? ORDER BY _order`, id)]))
    return { row, anak: isi(tabel, row.id), versi, anakVersi: isi(`_${tabel}_v_version`, versi.id) }
  })

const karya = berversi('works', ['gallery', 'achievements'])
const sensus = berversi('censuses', ['cohorts', 'interests', 'obstacles'])
const prestasi = all("SELECT * FROM achievements WHERE title NOT LIKE '%contoh%' ORDER BY id")
const dipakai = new Set([...karya.flatMap((k) => [k.row.cover_id, ...k.anak.gallery.map((g) => g.image_id)]), ...prestasi.map((p) => p.proof_id)].filter(Boolean))
const media = all('SELECT * FROM media').filter((m) => dipakai.has(m.id))

mkdirSync(path.join(out, 'media'), { recursive: true })
for (const m of media) for (const f of [m.filename, m.sizes_thumbnail_filename, m.sizes_card_filename]) if (f) cpSync(path.join('media', f), path.join(out, 'media', f))
await build({ entryPoints: ['scripts/server-db/pasang-isi.ts'], outfile: path.join(out, 'pasang-isi.mjs'), bundle: true, platform: 'node', format: 'esm', target: 'node22', charset: 'utf8', define: { ISI: JSON.stringify({ media, karya, sensus, prestasi }) } })
console.log(`${karya.length} karya, ${sensus.length} sensus, ${prestasi.length} prestasi, ${media.length} gambar`)
