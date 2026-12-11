/**
 * Menambahkan periode Kepengurusan 2024 (tanpa nama kabinet) beserta pengurusnya dari SK Rektor 899/UN28/PD/2024.
 * Jalankan: npx payload run scripts/import-2024.ts   (aman diulang: berhenti bila periode 2024 sudah ada)
 */
import { getPayload } from 'payload'

import config from '../src/payload.config'
import { BPO_2024, DEPT_2024, DE_2024, PEMBINA_2024 } from './data/kepengurusan-2024'

const payload = await getPayload({ config })

const exists = await payload.find({ collection: 'periods', where: { year: { equals: 2024 } }, limit: 1 })
if (exists.totalDocs > 0) {
  payload.logger.info('Dilewati: periode 2024 sudah ada.')
  process.exit(0)
}

const period = await payload.create({
  collection: 'periods',
  data: { label: 'Kepengurusan 2024', year: 2024, status: 'archived' },
  context: { skipActiveSync: true },
})

const depts = (await payload.find({ collection: 'departments', limit: 50 })).docs
let created = 0
let reused = 0

const person = async (name: string, angkatan?: number) => {
  const found = await payload.find({ collection: 'people', where: { name: { equals: name } }, limit: 1 })
  if (found.docs[0]) {
    reused++
    const p = found.docs[0]
    if (angkatan && !p.angkatan) await payload.update({ collection: 'people', id: p.id, data: { angkatan } })
    return p
  }
  created++
  return payload.create({ collection: 'people', data: { name, ...(angkatan ? { angkatan } : {}) } })
}

let n = 0
const add = async (name: string, angkatan: number | undefined, position: string, order: number, department?: number) => {
  const who = await person(name, angkatan)
  await payload.create({ collection: 'memberships', data: { person: who.id, period: period.id, position: position as never, order, ...(department ? { department } : {}) } })
  n++
}

for (const [i, [name]] of PEMBINA_2024.entries()) await add(name, undefined, 'pembina', i)
for (const [i, [pos, name, ang]] of DE_2024.entries()) await add(name, ang, pos, i)
for (const [slug, rows] of Object.entries(DEPT_2024)) {
  const dept = depts.find((d) => d.slug === slug)
  if (!dept) throw new Error(`Departemen ${slug} tidak ditemukan`)
  for (const [i, [name, ang]] of rows.entries()) await add(name, ang, i === 0 ? 'koordinator' : 'anggota', i === 0 ? 0 : i, dept.id)
}
for (const [i, [name, ang]] of BPO_2024.entries()) await add(name, ang, 'pengawas', i)

payload.logger.info(`Periode 2024 dibuat: ${n} keanggotaan, ${created} orang baru, ${reused} orang lama dipakai ulang.`)
process.exit(0)
