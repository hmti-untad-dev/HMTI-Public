/**
 * PenMas 2024 "Desa Binaan" di Sekolah Alam Dongi-Dongi: edisi kegiatan, album (11 foto), dan mitra beserta logonya.
 * Tanggal yang pasti hanya Dongi-Dongi Cup (19 Desember 2024, dari spanduk). Keterangan foto tanpa nama orang.
 * Hentikan server dulu, lalu: npx payload run scripts/dongi-dongi-2024.ts   (aman diulang)
 */
import path from 'node:path'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DIR = 'seed-assets/dongi-dongi-2024'
const SCHOOL = 'Sekolah Alam Dongi-Dongi'
const SCHOOL_IG = 'https://www.instagram.com/sekolahalamdongi/'
const FOUNDER_IG = 'https://www.instagram.com/stenleyk/'
const TITLE = 'Desa Binaan Dongi-Dongi 2024'

const PHOTOS: { file: string; caption: string }[] = [
  { file: 'foto-bersama', caption: 'Foto bersama anak-anak dan pengurus di depan Sekolah Alam Dongi-Dongi' },
  { file: 'belajar-ti', caption: 'Mengenalkan teknologi informasi kepada anak-anak di ruang kelas' },
  { file: 'bermain', caption: 'Bermain bersama anak-anak di lapangan' },
  { file: 'halaman', caption: 'Berkumpul di halaman sebelum kegiatan' },
  { file: 'duduk-bersama', caption: 'Anak-anak menyimak kegiatan di bawah tenda' },
  { file: 'cup', caption: 'Sekolah Alam Dongi-Dongi Cup, 19 Desember 2024' },
  { file: 'bingkisan', caption: 'Anak-anak membawa bingkisan, bersama spanduk Desa Binaan 2024' },
  { file: 'bersama-anak', caption: 'Pengurus dan anak-anak Dongi-Dongi' },
  { file: 'tim', caption: 'Tim HMTI bersama pihak Sekolah Alam Dongi-Dongi' },
  { file: 'malam', caption: 'Kebersamaan pengurus di malam hari' },
  { file: 'sekolah', caption: 'Bangunan Sekolah Alam Dongi-Dongi' },
]

const text = (t: string) => ({ type: 'text', version: 1, text: t, format: 0, mode: 'normal', style: '', detail: 0 })
const link = (t: string, url: string) => ({
  type: 'link', version: 3, format: '', indent: 0, direction: 'ltr' as const, fields: { linkType: 'custom', url, newTab: true }, children: [text(t)],
})
const par = (...children: object[]) => ({ type: 'paragraph', version: 1, format: '', indent: 0, direction: 'ltr' as const, textFormat: 0, children })
const description = {
  root: {
    type: 'root', version: 1, format: '' as const, indent: 0, direction: 'ltr' as const,
    children: [
      par(text('Pengabdian Masyarakat 2024 hadir sebagai Desa Binaan di Sekolah Alam Dongi-Dongi. Pengurus HMTI UNTAD mengenalkan teknologi informasi kepada anak-anak, bermain bersama di lapangan, dan ikut meramaikan Dongi-Dongi Cup.')),
      par(
        text('Kenali sekolahnya lebih dekat di Instagram '), link('@sekolahalamdongi', SCHOOL_IG),
        text(', dan ikuti juga pendirinya di '), link('@stenleyk', FOUNDER_IG), text('.'),
      ),
    ],
  },
}

const payload = await getPayload({ config })
const first = async (collection: 'programs' | 'periods' | 'editions' | 'albums' | 'partners' | 'media', where: object) =>
  (await payload.find({ collection, where: where as never, limit: 1, depth: 0 })).docs[0] as { id: number } | undefined

const upload = async (file: string, alt: string) => {
  const found = await first('media', { filename: { equals: file } })
  return (found ?? (await payload.create({ collection: 'media', data: { alt }, filePath: path.resolve(DIR, file) }))).id as number
}

const program = await first('programs', { slug: { equals: 'penmas' } })
const period = await first('periods', { year: { equals: 2024 } })
if (!program || !period) throw new Error('Program PenMas atau periode 2024 tidak ditemukan')

const photos: { image: number; caption: string }[] = []
for (const p of PHOTOS) photos.push({ image: await upload(`dongi-2024-${p.file}.webp`, p.caption), caption: p.caption })

const albumData = { title: TITLE, slug: 'desa-binaan-dongi-dongi-2024', year: 2024, cover: photos[0].image, photos }
const oldAlbum = await first('albums', { slug: { equals: albumData.slug } })
const album = oldAlbum
  ? await payload.update({ collection: 'albums', id: oldAlbum.id, data: albumData })
  : await payload.create({ collection: 'albums', data: albumData })

const editionData = {
  title: TITLE, program: program.id, period: period.id, status: 'selesai' as const, theme: 'Future in Our Hands',
  startDate: '2024-12-19T00:00:00.000+08:00', location: SCHOOL, description: description as never, cover: photos[0].image, album: album.id,
}
const oldEdition = await first('editions', { title: { equals: TITLE } })
const edition = oldEdition
  ? await payload.update({ collection: 'editions', id: oldEdition.id, data: editionData })
  : await payload.create({ collection: 'editions', data: editionData })

const partnerData = {
  name: SCHOOL, role: 'kolaborator' as const, url: SCHOOL_IG, editions: [edition.id], order: 4, logoOnDark: 'asli' as const,
  logo: await upload('sekolah-alam-dongi-dongi.webp', `Logo ${SCHOOL}`),
}
const oldPartner = await first('partners', { name: { equals: SCHOOL } })
if (oldPartner) await payload.update({ collection: 'partners', id: oldPartner.id, data: partnerData })
else await payload.create({ collection: 'partners', data: partnerData })

console.log(`Edisi "${TITLE}" dibuat: ${photos.length} foto, mitra ${SCHOOL}.`)
process.exit(0)
