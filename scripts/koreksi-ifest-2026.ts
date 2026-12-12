/**
 * Sekali jalan: `npx payload run scripts/koreksi-ifest-2026.ts` (hentikan server dulu). Koreksi dari pengurus (Desember 2026):
 * - peran dan edisi beberapa mitra (PY Palu sponsor, Medula.id media partner, Indibiz sponsor I-Fest 2026,
 *   Diskominfosantik mitra I-Fest 2025 dan 2026);
 * - keterangan foto album I-Fest Day 2026 yang keliru;
 * - menambah poster Seminar & Talkshow (beserta nama narasumber) ke album I-Fest Day 2026.
 * Aman diulang.
 */
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })

const editionId = async (title: string) => {
  const e = (await payload.find({ collection: 'editions', where: { title: { equals: title } }, limit: 1, depth: 0 })).docs[0]
  if (!e) throw new Error(`Edisi ${title} tidak ditemukan`)
  return e.id
}
const ifest25 = await editionId('Informatics Festival 2025')
const ifest26 = await editionId('Informatics Festival 2026')

// 1. Mitra
const PARTNERS: Record<string, { role?: 'sponsor' | 'media'; editions?: number[] }> = {
  'PY Palu (Python Sulawesi Tengah)': { role: 'sponsor' },
  'Medula.id': { role: 'media' },
  Indibiz: { editions: [ifest26] },
  'Diskominfosantik Sulteng': { editions: [ifest25, ifest26] },
}
for (const [name, data] of Object.entries(PARTNERS)) {
  const p = (await payload.find({ collection: 'partners', where: { name: { equals: name } }, limit: 1, depth: 0 })).docs[0]
  if (!p) throw new Error(`Mitra ${name} tidak ditemukan`)
  await payload.update({ collection: 'partners', id: p.id, data })
  console.log(`mitra ${name}: ${JSON.stringify(data)}`)
}

// 2. Keterangan foto
const FIX: Record<string, string> = {
  'Pembicara menyampaikan materi di panggung': 'Penampilan band mahasiswa di panggung',
  'Tim robotika di Expo Robotech': 'Peserta di Expo Inovasi Digital I-Fest',
  'Penyerahan sertifikat kepada pemenang lomba': 'Penyerahan sertifikat kepada narasumber talkshow',
  'Panitia I-Fest 2026 berpose di depan backdrop': 'Dewan Pengurus HMTI UNTAD 2026 berpose di depan backdrop',
}
const fix = (t?: string | null) => {
  if (!t) return t
  for (const [from, to] of Object.entries(FIX)) if (t.includes(from)) return t.replace(from, to)
  return t
}

const POSTER_FILE = 'poster-seminar-talkshow-ifest-day-2026.webp'
const POSTER_CAPTION =
  'Poster Seminar & Talkshow "Anak Muda Palu Menghadapi Disrupsi AI: Literasi, Keamanan, Kemandirian Berpikir", Kamis 3 Desember 2026 di Auditorium UNTAD. ' +
  'Narasumber: Juan Intan Kanggawaran (pakar transformasi digital dan AI, UNDP Asia Pacific), Jerry Hermanto, B.Sc (Hons) (alumnus NTU Singapura, co-founder Ostium), ' +
  'Yuri Yudhaswana Joefrie, Ph.D. (Kaprodi Teknik Informatika UNTAD, peneliti computer vision), Mohammad Aksyar, S.Sos., M.Si. (Kaprodi Sosiologi Unismuh Palu, founder Panrita Muda Indo), ' +
  'dan Ryan Hankey Ranonto (Ketua Yayasan Pukat Tentena Maroso, inisiator Python Chapter Palu). Moderator: Nisa Khaerati (Duta Pemuda Indonesia Prov. Sulteng 2025).'

const album = (await payload.find({ collection: 'albums', where: { slug: { equals: 'i-fest-day-2026' } }, limit: 1, depth: 1 })).docs[0]
if (!album) throw new Error('Album i-fest-day-2026 tidak ditemukan')

for (const ph of album.photos ?? []) {
  const m = typeof ph.image === 'object' ? ph.image : null
  if (m && fix(m.alt) !== m.alt) {
    await payload.update({ collection: 'media', id: m.id, data: { alt: fix(m.alt)! } })
    console.log(`alt media ${m.id}: ${fix(m.alt)}`)
  }
}

let poster = (await payload.find({ collection: 'media', where: { filename: { equals: POSTER_FILE } }, limit: 1, depth: 0 })).docs[0]
if (!poster) {
  poster = await payload.create({
    collection: 'media',
    data: { alt: 'I-Fest Day 2026: Poster Seminar & Talkshow "Anak Muda Palu Menghadapi Disrupsi AI" beserta para narasumber' },
    filePath: path.resolve('seed-assets/ifest-2026', POSTER_FILE),
  })
  console.log('poster diunggah')
}
const photos = (album.photos ?? []).map((ph) => ({ image: typeof ph.image === 'object' ? ph.image.id : ph.image, caption: fix(ph.caption) }))
if (!photos.some((ph) => ph.image === poster.id)) photos.splice(1, 0, { image: poster.id, caption: POSTER_CAPTION })
await payload.update({ collection: 'albums', id: album.id, data: { photos } })
console.log(`album: ${photos.length} foto`)

// Galeri program (dipakai kolase hero).
const { docs: programs } = await payload.find({ collection: 'programs', limit: 100, depth: 0 })
for (const prog of programs) {
  const gallery = prog.gallery ?? []
  if (!gallery.some((g) => fix(g.caption) !== g.caption)) continue
  await payload.update({ collection: 'programs', id: prog.id, data: { gallery: gallery.map((g) => ({ ...g, caption: fix(g.caption) })) } })
  console.log(`galeri program ${prog.name} dikoreksi`)
}
process.exit(0)
