/**
 * Sekali jalan: `npx payload run scripts/ganti-ketua2-2024.ts` (hentikan server dulu).
 * Koreksi Ketua II periode 2024: Muh. Fikri Firman (sebelumnya tertulis Muh. Ikra Nur Satya).
 * Judul jabatan (membership) dibentuk ulang oleh hook koleksi Memberships.
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })
const period = (await payload.find({ collection: 'periods', where: { year: { equals: 2024 } }, limit: 1, depth: 0 })).docs[0]
if (!period) throw new Error('Periode 2024 tidak ditemukan')
const m = (await payload.find({ collection: 'memberships', where: { and: [{ period: { equals: period.id } }, { position: { equals: 'ketua2' } }] }, limit: 1, depth: 0 })).docs[0]
if (!m) throw new Error('Ketua II 2024 tidak ditemukan')
const personId = typeof m.person === 'object' ? m.person.id : m.person
await payload.update({ collection: 'people', id: personId, data: { name: 'Muh. Fikri Firman' } })
const updated = await payload.update({ collection: 'memberships', id: m.id, data: {} })
console.log(`Ketua II 2024: ${updated.title}`)
process.exit(0)
