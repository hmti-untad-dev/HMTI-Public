/**
 * Memasang foto pengurus 2023 ke data Anggota (berkas di seed-assets/pengurus-2023, nama berkas = slug nama).
 * Jalankan: npx payload run scripts/foto-pengurus-2023.ts   (aman diulang: media dicari dari nama berkas)
 */
import path from 'node:path'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DIR = 'seed-assets/pengurus-2023'
const FOTO: { name: string; file: string }[] = [
  { name: 'Muhammad Taufik Saleh', file: 'muhammad-taufik-saleh.webp' },
  { name: 'Parhan Pauji Salim', file: 'parhan-pauji-salim.webp' },
]

const payload = await getPayload({ config })

for (const f of FOTO) {
  const { docs } = await payload.find({ collection: 'people', where: { name: { equals: f.name } }, limit: 1 })
  const person = docs[0]
  if (!person) throw new Error(`Anggota ${f.name} tidak ditemukan`)
  const found = await payload.find({ collection: 'media', where: { filename: { equals: f.file } }, limit: 1 })
  const media = found.docs[0] ?? (await payload.create({ collection: 'media', data: { alt: f.name }, filePath: path.resolve(DIR, f.file) }))
  await payload.update({ collection: 'people', id: person.id, data: { photo: media.id } })
  payload.logger.info(`Foto dipasang: ${f.name}`)
}
process.exit(0)
