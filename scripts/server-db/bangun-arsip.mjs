/**
 * Mengemas pasang-arsip.ts beserta foto dan Referensi LPJ. Album dan foto diambil dari hmti.db. Referensi LPJ dibaca dari
 * berkas di luar repo, karena repo ini publik dan isinya hanya untuk pengurus.
 * Jalankan dari folder proyek: node scripts/server-db/bangun-arsip.mjs <referensi-lpj.json> <folder-hasil>
 */
import { cpSync, mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

import { build } from 'esbuild'

const [sumberLpj, out] = process.argv.slice(2)
if (!out) throw new Error('Sebutkan berkas referensi LPJ dan folder hasilnya.')
const lpj = JSON.parse(readFileSync(sumberLpj, 'utf8'))
const db = new DatabaseSync('hmti.db', { readOnly: true })
const all = (q, ...p) => db.prepare(q).all(...p).map((r) => ({ ...r }))

const { ALBUM_ARSIP } = await import('../data/arsip-foto.ts')
const album = ALBUM_ARSIP.map(({ slug }) => {
  const [a] = all('SELECT a.id, a.slug, a.title, a.year, m.filename cover FROM albums a JOIN media m ON m.id = a.cover_id WHERE a.slug = ?', slug)
  if (!a) throw new Error(`Album ${slug} belum ada di hmti.db`)
  const { id, ...isi } = a
  return { ...isi, photos: all('SELECT m.filename file, p.caption FROM albums_photos p JOIN media m ON m.id = p.image_id WHERE p._parent_id = ? ORDER BY p._order', id) }
})
const dipakai = new Set(album.flatMap((a) => a.photos.map((p) => p.file)))
const media = all('SELECT * FROM media').filter((m) => dipakai.has(m.filename))

mkdirSync(path.join(out, 'media'), { recursive: true })
for (const m of media) for (const f of [m.filename, m.sizes_thumbnail_filename, m.sizes_card_filename]) if (f) cpSync(path.join('media', f), path.join(out, 'media', f))
await build({ entryPoints: ['scripts/server-db/pasang-arsip.ts'], outfile: path.join(out, 'pasang-arsip.mjs'), bundle: true, platform: 'node', format: 'esm', target: 'node22', charset: 'utf8', define: { ARSIP: JSON.stringify({ media, album, lpj }) } })
console.log(`${album.length} album, ${media.length} foto, ${lpj.length} referensi LPJ`)
