/**
 * Membangun perbarui.ts menjadi satu berkas tanpa dependensi, siap diunggah ke server.
 * Jalankan dari folder proyek: node scripts/server-db/bangun.mjs <berkas-hasil>
 */
import { DatabaseSync } from 'node:sqlite'

import { build } from 'esbuild'

const outfile = process.argv[2]
if (!outfile) throw new Error('Sebutkan berkas hasilnya.')
const db = new DatabaseSync('hmti.db', { readOnly: true })
const tabel = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()
const skema = Object.fromEntries(tabel.map(({ name }) => [name, db.prepare(`PRAGMA table_info(\`${name}\`)`).all().map((k) => k.name)]))

await build({ entryPoints: ['scripts/server-db/perbarui.ts'], outfile, bundle: true, platform: 'node', format: 'esm', target: 'node22', charset: 'utf8', define: { SKEMA: JSON.stringify(skema) } })
