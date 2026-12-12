/**
 * Sekali jalan: `npx payload run scripts/ifest-day-2026.ts` (hentikan server dulu).
 * Mengisi album "I-Fest Day 2026" (3 Desember 2026) dengan 20 foto kurasi dari Drive dokumentasi panitia,
 * disimpan di seed-assets/ifest-2026/ (tidak ikut repo), lalu menautkan album dan sampulnya ke edisi I-Fest 2026.
 * Aman diulang: foto yang namanya sudah ada di media dipakai ulang.
 */
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const CAPTIONS = [
  'Layar pembuka I-Fest 2026: Play the Tech, Lead the Track',
  'Suasana aula sebelum acara dimulai',
  'Peserta memadati aula I-Fest Day',
  'Penampilan di panggung disaksikan peserta',
  'Penampilan band mahasiswa di panggung',
  'Peserta di Expo Inovasi Digital I-Fest',
  'Booth pameran inovasi digital',
  'Booth ekonomi kreatif I-Fest 2026',
  'Pengunjung menempel foto di papan Informatics Festival 2026',
  'Antrean di photobooth I-Fest',
  'Para juara berfoto dengan papan penghargaan',
  'Penyerahan sertifikat kepada narasumber talkshow',
  'Pemenang tantangan Maxim menerima hadiah',
  'Foto bersama peserta dan panitia di aula',
  'Dewan Pengurus HMTI UNTAD 2026 berpose di depan backdrop',
  'Aula menjelang malam penutupan',
  'Peserta bersorak di malam penutupan',
  'Keseruan penonton di bawah lampu panggung',
  'Penampilan DJ di malam penutupan',
  'Penyerahan penghargaan di panggung',
]
const COVER = 0

const payload = await getPayload({ config })
const dir = path.resolve('seed-assets/ifest-2026')
const photos: { image: number; caption: string }[] = []
for (const [i, caption] of CAPTIONS.entries()) {
  const file = `ifest-day-2026-${String(i + 1).padStart(2, '0')}.jpg`
  const found = (await payload.find({ collection: 'media', where: { filename: { like: file.replace('.jpg', '') } }, limit: 1, depth: 0 })).docs[0]
  const media = found ?? (await payload.create({ collection: 'media', data: { alt: `I-Fest Day 2026: ${caption}` }, filePath: path.join(dir, file) }))
  photos.push({ image: media.id as number, caption })
}

const edition = (await payload.find({ collection: 'editions', where: { title: { equals: 'Informatics Festival 2026' } }, limit: 1, depth: 0 })).docs[0]
const albumData = { title: 'I-Fest Day 2026', year: 2026, cover: photos[COVER].image, photos }
const albumFound = (await payload.find({ collection: 'albums', where: { title: { in: ['Dokumentasi I-Fest 2026', albumData.title] } }, limit: 1, depth: 0 })).docs[0]
const album = albumFound
  ? await payload.update({ collection: 'albums', id: albumFound.id, data: { ...albumData, slug: 'i-fest-day-2026' } })
  : await payload.create({ collection: 'albums', data: { ...albumData, slug: 'i-fest-day-2026' } })
if (edition) await payload.update({ collection: 'editions', id: edition.id, data: { album: album.id, cover: photos[COVER].image } })
console.log(`Album "${album.title}" berisi ${photos.length} foto${edition ? ', tertaut ke edisi I-Fest 2026' : ''}.`)
process.exit(0)
