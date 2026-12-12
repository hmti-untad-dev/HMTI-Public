/**
 * Sekali jalan: `npx payload run scripts/ifest-2026-mitra.ts` (hentikan server dulu).
 * Mengunggah logo mitra dan sponsor I-Fest 2026 dari seed-assets/mitra-ifest-2026/ (tidak ikut repo),
 * lalu menautkan tiap mitra ke edisi I-Fest 2026. Mitra yang sudah ada (dari I-Fest 2025) diberi logo dan
 * edisi barunya ditambahkan; yang belum ada dibuat. Aman diulang: logo dan mitra yang sudah ada dipakai ulang.
 */
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'

type Role = 'kolaborator' | 'sponsor-utama' | 'sponsor' | 'media'
const MITRA: { file: string; name: string; role: Role }[] = [
  { file: 'telkom-indonesia', name: 'Telkom Indonesia Sulbagteng', role: 'sponsor' },
  { file: 'maxim', name: 'Maxim', role: 'sponsor' },
  { file: 'laz-hadji-kalla', name: 'Lembaga Amil Zakat Hadji Kalla', role: 'sponsor' },
  { file: 'google-student-ambassador', name: 'Google Student Ambassador Program', role: 'sponsor' },
  { file: 'sultan-music', name: 'Sultan Music', role: 'sponsor' },
  { file: 'serpis-koding', name: 'Serpis Koding', role: 'sponsor' },
  { file: 'solo-indah', name: 'Solo Indah', role: 'sponsor' },
  { file: 'rocket-chicken', name: 'Rocket Chicken', role: 'sponsor' },
  { file: 'medula-id', name: 'Medula.id', role: 'sponsor' },
  { file: 'sarkop', name: 'Sarkop.', role: 'sponsor' },
  { file: 'rindyu-coffee', name: 'Rindyu Coffee', role: 'sponsor' },
  { file: 'yotta', name: 'Yotta!', role: 'sponsor' },
  { file: 'sj-cafe-eatry', name: 'SJ Cafe & Eatry by Celebes', role: 'sponsor' },
  { file: 'kapfee', name: 'Kapfee.', role: 'sponsor' },
  { file: 'hannah-asa-indonesia', name: 'Hannah Asa Indonesia', role: 'sponsor' },
  { file: 'siga-creative-studio', name: 'SIGA Creative Studio', role: 'media' },
  { file: 'hi-tadulako', name: 'hi.tadulako', role: 'media' },
  { file: 'py-palu', name: 'PY Palu (Python Sulawesi Tengah)', role: 'media' },
  { file: 'generasi-baru-indonesia-sulteng', name: 'Generasi Baru Indonesia Sulawesi Tengah', role: 'media' },
]

const payload = await getPayload({ config })
const edition = (await payload.find({ collection: 'editions', where: { title: { equals: 'Informatics Festival 2026' } }, limit: 1, depth: 0 })).docs[0]
if (!edition) throw new Error('Edisi Informatics Festival 2026 tidak ditemukan')

const dir = path.resolve('seed-assets/mitra-ifest-2026')
const last = (await payload.find({ collection: 'partners', sort: '-order', limit: 1, depth: 0 })).docs[0]
let order = (last?.order ?? 0) + 1

for (const m of MITRA) {
  const file = `mitra-${m.file}`
  const media =
    (await payload.find({ collection: 'media', where: { filename: { like: file } }, limit: 1, depth: 0 })).docs[0] ??
    (await payload.create({ collection: 'media', data: { alt: `Logo ${m.name}` }, filePath: path.join(dir, `${file}.png`) }))

  const existing = (await payload.find({ collection: 'partners', where: { name: { equals: m.name } }, limit: 1, depth: 0 })).docs[0]
  if (existing) {
    const editions = (existing.editions ?? []).map((e) => (typeof e === 'object' ? e.id : e))
    await payload.update({
      collection: 'partners',
      id: existing.id,
      data: { logo: media.id, editions: editions.includes(edition.id) ? editions : [...editions, edition.id] },
    })
    console.log(`diperbarui  ${m.name}`)
  } else {
    await payload.create({ collection: 'partners', data: { name: m.name, role: m.role, logo: media.id, editions: [edition.id], order: order++ } })
    console.log(`ditambahkan ${m.name}`)
  }
}
process.exit(0)
