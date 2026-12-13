/**
 * Sekali jalan: `npx payload run scripts/dokumentasi-2026.ts` (hentikan server dulu).
 * Album dokumentasi Bina Akrab Algomatik XIII, Penalaran Keilmuan 2026, IBM 2026, dan Latihan Kepemimpinan 2026, foto di seed-assets/ (tidak ikut repo).
 * Album ditautkan ke edisi 2026 programnya; sampul edisi dan program diisi foto pertama.
 * Aman diulang: foto yang namanya sudah ada di media dipakai ulang, album dengan slug sama diperbarui.
 */
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'

type Photo = { file: string; caption: string; focus?: [number, number] }
/**
 * oldSlug: album contoh bawaan seed yang diganti isinya.
 * gallery: urutan foto (indeks di photos) untuk galeri program; foto pertamanya dipakai kolase hero beranda.
 */
type Album = { program: string; edition: string; title: string; slug: string; oldSlug?: string; dir: string; photos: Photo[]; gallery?: number[] }

const ALBUMS: Album[] = [
  {
    program: 'algomatik',
    edition: 'ALGOMATIK 2026',
    title: 'Bina Akrab Algomatik XIII',
    slug: 'algomatik-xiii-2026',
    dir: 'seed-assets/algomatik-2026',
    // Foto massal terlalu kecil di kartu hero persegi; foto bersama di aula yang wajahnya terlihat.
    gallery: [1, 2],
    photos: [
      { file: 'algomatik-xiii-01.jpg', caption: 'Foto bersama peserta dan panitia Bina Akrab Algomatik XIII', focus: [50, 75] },
      { file: 'algomatik-xiii-02.jpg', caption: 'Foto bersama di depan banner Bina Akrab Algomatik XIII, aula Fakultas Teknik UNTAD', focus: [50, 60] },
      { file: 'algomatik-xiii-03.jpg', caption: 'Peserta membentangkan spanduk "We Make A Better Future"', focus: [50, 78] },
    ],
  },
  {
    program: 'penalaran-keilmuan',
    edition: 'Penalaran Keilmuan 2026',
    title: 'Penalaran Keilmuan 2026',
    slug: 'penalaran-keilmuan-2026',
    dir: 'seed-assets/penalaran-2026',
    photos: [
      { file: 'penalaran-keilmuan-2026-01.jpg', caption: 'Pemateri membawakan materi Konsep API dan Integrasi Sistem', focus: [25, 45] },
      { file: 'penalaran-keilmuan-2026-02.jpg', caption: 'Peserta menyimak materi sambil mencoba langsung di laptop' },
      { file: 'penalaran-keilmuan-2026-03.jpg', caption: 'Praktik bersama dengan kode yang ditampilkan di proyektor' },
      { file: 'penalaran-keilmuan-2026-04.jpg', caption: 'Diskusi dan ngoding bareng hingga malam' },
    ],
  },
  {
    program: 'ibm',
    edition: 'Interaksi Bulanan Mahasiswa 2026',
    title: 'Interaksi Bulanan Mahasiswa 2026',
    slug: 'ibm-2026',
    oldSlug: 'album-contoh-4',
    dir: 'seed-assets/ibm-2026',
    photos: [
      { file: 'ibm-2026-01.jpg', caption: 'Foto bersama peserta IBM di aula Fakultas Teknik UNTAD', focus: [55, 60] },
      { file: 'ibm-2026-02.jpg', caption: 'Foto bersama pemateri dan peserta IBM', focus: [45, 60] },
      { file: 'ibm-2026-03.jpg', caption: 'Pemateri dan peserta IBM berpose usai sesi', focus: [55, 60] },
      { file: 'ibm-2026-04.jpg', caption: 'Sesi IBM daring lewat Google Meet (nama peserta disamarkan)' },
    ],
  },
  {
    program: 'latihan-kepemimpinan',
    edition: 'Latihan Kepemimpinan 2026',
    title: 'Latihan Kepemimpinan 2026',
    slug: 'lk-2026',
    dir: 'seed-assets/lk-2026',
    // Hero memakai foto diskusi di panggung (wajah terlihat di kartu persegi), lalu foto bersama.
    gallery: [1, 0],
    photos: [
      { file: 'lk-2026-01.jpg', caption: 'Foto bersama seluruh peserta Latihan Kepemimpinan 2026', focus: [50, 70] },
      { file: 'lk-2026-02.jpg', caption: 'Peserta berdiskusi di panggung, di depan banner Latihan Kepemimpinan 2026' },
      { file: 'lk-2026-03.jpg', caption: 'Foto bersama panitia dan peserta di aula', focus: [50, 70] },
      { file: 'lk-2026-04.jpg', caption: 'Peserta menyimak materi di aula', focus: [60, 60] },
    ],
  },
]

const payload = await getPayload({ config })
for (const a of ALBUMS) {
  const photos: { image: number; caption: string }[] = []
  for (const p of a.photos) {
    const base = p.file.replace('.jpg', '')
    const found = (await payload.find({ collection: 'media', where: { filename: { like: base } }, limit: 1, depth: 0 })).docs[0]
    const focal = p.focus ? { focalX: p.focus[0], focalY: p.focus[1] } : {}
    const media = found
      ? await payload.update({ collection: 'media', id: found.id, data: { alt: `${a.title}: ${p.caption}`, ...focal } })
      : await payload.create({ collection: 'media', data: { alt: `${a.title}: ${p.caption}`, ...focal }, filePath: path.resolve(a.dir, p.file) })
    photos.push({ image: media.id as number, caption: p.caption })
  }
  const cover = photos[0].image
  const data = { title: a.title, slug: a.slug, year: 2026, cover, photos }
  const existing = (await payload.find({ collection: 'albums', where: { slug: { in: [a.slug, a.oldSlug].filter(Boolean) } }, limit: 1, depth: 0 })).docs[0]
  const album = existing
    ? await payload.update({ collection: 'albums', id: existing.id, data })
    : await payload.create({ collection: 'albums', data })

  const program = (await payload.find({ collection: 'programs', where: { slug: { equals: a.program } }, limit: 1, depth: 0 })).docs[0]
  const edition = program
    ? (await payload.find({ collection: 'editions', where: { and: [{ program: { equals: program.id } }, { title: { equals: a.edition } }] }, limit: 1, depth: 0 })).docs[0]
    : undefined
  if (edition) await payload.update({ collection: 'editions', id: edition.id, data: { album: album.id, cover } })
  if (program && !program.cover) await payload.update({ collection: 'programs', id: program.id, data: { cover } })
  if (program && a.gallery) {
    const gallery = a.gallery.map((i) => photos[i])
    await payload.update({ collection: 'programs', id: program.id, data: { gallery } })
  }
  console.log(`Album "${album.title}": ${photos.length} foto${edition ? `, tertaut ke ${edition.title}` : ', edisi tidak ditemukan'}.`)
}
process.exit(0)
