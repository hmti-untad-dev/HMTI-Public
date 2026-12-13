/**
 * Menambahkan Instagram dan karya Animedia Tadulako (dari pengurus, Desember 2026) ke entri yang sudah ada.
 * Jalankan: npx payload run scripts/lengkapi-animedia.ts. Aman diulang: hanya mengisi kolom yang masih kosong.
 */
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DATA = {
  instagram: 'https://www.instagram.com/animediatadulako/',
  works: 'Video MyPertamina Berbagi Ramadan, Maret 2026 | https://www.instagram.com/p/DVyd39rGRwW/',
}

const payload = await getPayload({ config })
const { docs } = await payload.find({ collection: 'communities', where: { name: { equals: 'Animedia Tadulako' } }, limit: 1 })
const doc = docs[0]
if (!doc) throw new Error('Animedia Tadulako belum ada. Jalankan scripts/import-komunitas.ts dulu.')
await payload.update({ collection: 'communities', id: doc.id, data: { instagram: doc.instagram || DATA.instagram, works: doc.works || DATA.works } })
payload.logger.info('Animedia Tadulako dilengkapi.')
process.exit(0)
