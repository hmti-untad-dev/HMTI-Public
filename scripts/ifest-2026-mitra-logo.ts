/**
 * Sekali jalan: `npx payload run scripts/ifest-2026-mitra-logo.ts` (hentikan server dulu).
 * Mengganti logo mitra dengan versi tanpa latar putih (kecuali yang ada di ASLI) (seed-assets/mitra-ifest-2026/tanpa-latar/, tidak ikut repo),
 * menyetel tampilan logo di tema gelap, menambah Generation Girl Palu ke I-Fest 2026, dan mengisi lokasi I-Fest 2026.
 */
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'

// Logo bertinta hitam/gelap yang tenggelam di tema gelap: tampil putih di sana.
const PUTIH = new Set(['maxim', 'kapfee', 'siga-creative-studio', 'telkom-indonesia', 'serpis-koding', 'hannah-asa-indonesia', 'generasi-baru-indonesia-sulteng'])
// Logo yang rusak bila latarnya dihapus (pita Google, sinar Sarkop): pakai berkas asli apa adanya, warna asli.
const ASLI = new Set(['google-student-ambassador', 'sarkop'])

const payload = await getPayload({ config })
const dir = path.resolve('seed-assets/mitra-ifest-2026/tanpa-latar')
const rawDir = path.resolve('seed-assets/mitra-ifest-2026')
const edition = (await payload.find({ collection: 'editions', where: { title: { equals: 'Informatics Festival 2026' } }, limit: 1, depth: 0 })).docs[0]
if (!edition) throw new Error('Edisi Informatics Festival 2026 tidak ditemukan')

await payload.update({ collection: 'editions', id: edition.id, data: { location: 'Gedung Auditorium Universitas Tadulako' } })
console.log('lokasi I-Fest 2026 diisi')

// Mitra baru: Generation Girl Palu.
const gg = 'Generation Girl Palu'
if (!(await payload.find({ collection: 'partners', where: { name: { equals: gg } }, limit: 1 })).docs[0]) {
  const media = await payload.create({ collection: 'media', data: { alt: `Logo ${gg}` }, filePath: path.join(dir, 'mitra-generation-girl-palu.png') })
  const last = (await payload.find({ collection: 'partners', sort: '-order', limit: 1, depth: 0 })).docs[0]
  await payload.create({ collection: 'partners', data: { name: gg, role: 'media', logo: media.id, editions: [edition.id], order: (last?.order ?? 0) + 1 } })
  console.log(`ditambahkan ${gg}`)
}

// Ganti berkas logo lama dengan versi tanpa latar, lalu setel tampilan di tema gelap.
const { docs: partners } = await payload.find({ collection: 'partners', where: { logo: { exists: true } }, limit: 200, depth: 1 })
for (const p of partners) {
  const logo = typeof p.logo === 'object' ? p.logo : null
  const slug = logo?.filename?.match(/^mitra-(.+?)(-\d+)?\.webp$/)?.[1]
  if (!logo || !slug || slug === 'generation-girl-palu') continue
  await payload.update({ collection: 'media', id: logo.id, data: {}, filePath: path.join(ASLI.has(slug) ? rawDir : dir, `mitra-${slug}.png`), overwriteExistingFiles: true })
  await payload.update({ collection: 'partners', id: p.id, data: { logoOnDark: PUTIH.has(slug) ? 'putih' : 'asli' } })
  console.log(`logo diganti ${p.name}${PUTIH.has(slug) ? ' (putih di tema gelap)' : ''}`)
}
process.exit(0)
