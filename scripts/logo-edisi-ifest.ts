/**
 * Sekali jalan: `npx payload run scripts/logo-edisi-ifest.ts` (hentikan server dulu).
 * Memasang logo I-Fest 2025 dan 2026 dari seed-assets/logo-edisi/ (tidak ikut repo). Logo 2025 bertulisan putih,
 * jadi tema terang memakai versi bertinta gelap dan tema gelap memakai versi asli.
 */
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const LOGOS: { title: string; logo: string; dark?: string }[] = [
  // Logo pelangi milik I-Fest 2025, logo ungu milik I-Fest 2026 (sesuai poster I-Fest Day 2026).
  { title: 'Informatics Festival 2025', logo: 'ifest-pelangi.png', dark: 'ifest-pelangi-gelap.png' },
  { title: 'Informatics Festival 2026', logo: 'ifest-ungu.png' },
]

const payload = await getPayload({ config })
const dir = path.resolve('seed-assets/logo-edisi')

async function upsert(current: unknown, file: string, alt: string) {
  const filePath = path.join(dir, file)
  const id = current && typeof current === 'object' ? (current as { id: number }).id : (current as number | null)
  if (id) {
    await payload.update({ collection: 'media', id, data: {}, filePath, overwriteExistingFiles: true })
    return id
  }
  return (await payload.create({ collection: 'media', data: { alt }, filePath })).id
}

for (const l of LOGOS) {
  const e = (await payload.find({ collection: 'editions', where: { title: { equals: l.title } }, limit: 1, depth: 0 })).docs[0]
  if (!e) throw new Error(`Edisi ${l.title} tidak ditemukan`)
  const logo = await upsert(e.logo, l.logo, `Logo ${l.title}`)
  const logoDark = l.dark ? await upsert(e.logoDark, l.dark, `Logo ${l.title} (tema gelap)`) : null
  await payload.update({ collection: 'editions', id: e.id, data: { logo, logoDark } })
  console.log(`logo ${l.title}${l.dark ? ' (+ versi tema gelap)' : ''}`)
}
process.exit(0)
