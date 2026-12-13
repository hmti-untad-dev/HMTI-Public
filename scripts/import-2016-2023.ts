/**
 * Menambahkan periode Kepengurusan 2016 (SK Dekan 040/UN28.1.31/KM/2016) dan 2023 (SK Rektor 6049/UN28/PD/2023)
 * beserta pengurusnya. Divisi lama 2016 dibuat sebagai departemen terpisah (lihat DEPT_LAMA_2016).
 * Jalankan: npx payload run scripts/import-2016-2023.ts   (aman diulang: periode yang sudah ada dilewati)
 */
import { getPayload } from 'payload'

import config from '../src/payload.config'
import { BPO_2016, DEPT_2016, DEPT_LAMA_2016, DE_2016, PEMBINA_2016 } from './data/kepengurusan-2016'
import { BPO_2023, DEPT_2023, DE_2023, PEMBINA_2023 } from './data/kepengurusan-2023'

type Row = [name: string, angkatan?: number]
type Data = { year: number; pembina: Row[]; de: [string, ...Row][]; dept: Record<string, Row[]>; bpo: Row[] }

const payload = await getPayload({ config })

for (const d of DEPT_LAMA_2016) {
  const found = await payload.find({ collection: 'departments', where: { slug: { equals: d.slug } }, limit: 1 })
  if (found.totalDocs === 0) await payload.create({ collection: 'departments', data: { ...d } })
}
const depts = (await payload.find({ collection: 'departments', limit: 100 })).docs

let created = 0
let reused = 0
/** Orang dicocokkan dari nama; nama sama dengan angkatan berbeda dianggap orang lain (mis. Munawir 2014 dan 2021). */
const person = async (name: string, angkatan?: number) => {
  const { docs } = await payload.find({ collection: 'people', where: { name: { equals: name } }, limit: 10 })
  const p = docs.find((d) => !angkatan || !d.angkatan || d.angkatan === angkatan)
  if (p) {
    reused++
    if (angkatan && !p.angkatan) await payload.update({ collection: 'people', id: p.id, data: { angkatan } })
    return p
  }
  created++
  return payload.create({ collection: 'people', data: { name, ...(angkatan ? { angkatan } : {}) } })
}

const run = async ({ year, pembina, de, dept, bpo }: Data) => {
  const exists = await payload.find({ collection: 'periods', where: { year: { equals: year } }, limit: 1 })
  if (exists.totalDocs > 0) return payload.logger.info(`Dilewati: periode ${year} sudah ada.`)

  const period = await payload.create({
    collection: 'periods',
    data: { label: `Kepengurusan ${year}`, year, status: 'archived' },
    context: { skipActiveSync: true },
  })
  let n = 0
  const add = async (name: string, angkatan: number | undefined, position: string, order: number, department?: number) => {
    const who = await person(name, angkatan)
    await payload.create({ collection: 'memberships', data: { person: who.id, period: period.id, position: position as never, order, ...(department ? { department } : {}) } })
    n++
  }
  for (const [i, [name]] of pembina.entries()) await add(name, undefined, 'pembina', i)
  for (const [i, [pos, name, ang]] of de.entries()) await add(name, ang, pos, i)
  for (const [slug, rows] of Object.entries(dept)) {
    const d = depts.find((x) => x.slug === slug)
    if (!d) throw new Error(`Departemen ${slug} tidak ditemukan`)
    for (const [i, [name, ang]] of rows.entries()) await add(name, ang, i === 0 ? 'koordinator' : 'anggota', i, d.id)
  }
  for (const [i, [name, ang]] of bpo.entries()) await add(name, ang, 'pengawas', i)
  payload.logger.info(`Periode ${year} dibuat: ${n} keanggotaan.`)
}

await run({ year: 2016, pembina: PEMBINA_2016, de: DE_2016, dept: DEPT_2016, bpo: BPO_2016 })
await run({ year: 2023, pembina: PEMBINA_2023, de: DE_2023, dept: DEPT_2023, bpo: BPO_2023 })
payload.logger.info(`${created} orang baru, ${reused} orang lama dipakai ulang.`)
process.exit(0)
