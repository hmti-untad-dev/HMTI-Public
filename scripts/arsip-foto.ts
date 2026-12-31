/**
 * Sekali jalan: `npx payload run scripts/arsip-foto.ts` (hentikan server dulu).
 * Album dokumentasi 2017, 2023, 2024, 2025, dan 2026 pilihan dari arsip himpunan. Foto disimpan di
 * seed-assets/arsip-foto/<slug>-NN.jpg (tidak ikut repo). `pakai` memakai media yang sudah ada di CMS.
 * Aman diulang: media dengan nama file sama dipakai ulang, album dengan slug sama diperbarui.
 */
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { ALBUM_ARSIP } from './data/arsip-foto'

const DIR = 'seed-assets/arsip-foto'
const payload = await getPayload({ config })
for (const a of ALBUM_ARSIP) {
  const photos: { image: number; caption: string }[] = []
  for (const [i, p] of a.photos.entries()) {
    const name = p.pakai ?? `${a.slug}-foto-${String(i + 1).padStart(2, '0')}`
    const found = (await payload.find({ collection: 'media', where: { filename: { equals: `${name}.webp` } }, limit: 1, depth: 0 })).docs[0]
    if (!found && p.pakai) throw new Error(`Media ${name}.webp tidak ditemukan`)
    const data = { alt: `${a.title}: ${p.caption}` }
    const media = found
      ? await payload.update({ collection: 'media', id: found.id, data })
      : await payload.create({ collection: 'media', data, filePath: path.resolve(DIR, `${name}.jpg`) })
    photos.push({ image: media.id as number, caption: p.caption })
  }
  const data = { title: a.title, slug: a.slug, year: a.year, cover: photos[a.cover ?? 0].image, photos }
  const existing = (await payload.find({ collection: 'albums', where: { slug: { equals: a.slug } }, limit: 1, depth: 0 })).docs[0]
  if (existing) await payload.update({ collection: 'albums', id: existing.id, data })
  else await payload.create({ collection: 'albums', data })
  console.log(`Album ${a.year} "${a.title}": ${photos.length} foto.`)
}
process.exit(0)
