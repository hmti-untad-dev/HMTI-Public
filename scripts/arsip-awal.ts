/**
 * Sekali jalan: `npx payload run scripts/arsip-awal.ts` (hentikan server dulu).
 * Album arsip kegiatan 2015-2017 untuk Galeri (pilihan tahun 2015, 2016, 2017). Foto dari Instagram @hmtiuntad
 * dan presentasi sejarah Ketua Umum pertama, disimpan di seed-assets/arsip-awal/ (tidak ikut repo).
 * Aman diulang: media dengan nama file sama dipakai ulang, album dengan slug sama diperbarui.
 */
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const DIR = 'seed-assets/arsip-awal'
type Photo = { file: string; caption: string; focus?: [number, number] }
type Album = { title: string; slug: string; year: number; photos: Photo[] }

const ALBUMS: Album[] = [
  {
    title: 'Dies Natalis Pertama',
    slug: 'dies-natalis-pertama-2015',
    year: 2015,
    photos: [
      { file: 'dies-1-2015-05', caption: 'Foto bersama di depan panggung "First Step for a Better Future"' },
      { file: 'dies-1-2015-02', caption: 'Pengurus dan anggota berfoto bersama pada malam Dies Natalis pertama' },
      { file: 'dies-1-2015-03', caption: 'Spanduk 1st Dies Natalis HMTI UNTAD, 30 Mei 2015' },
      { file: 'dies-1-2015-06', caption: 'Tiup lilin ulang tahun pertama HMTI' },
      { file: 'dies-1-2015-07', caption: 'Potong kue Dies Natalis pertama' },
      { file: 'dies-1-2015-04', caption: 'Kue ulang tahun pertama HMTI UNTAD' },
      { file: 'dies-1-2015-01', caption: 'Panggung Dies Natalis pertama' },
    ],
  },
  {
    title: 'Bakti Sosial Panti Asuhan As-Salam',
    slug: 'baksos-as-salam-2015',
    year: 2015,
    photos: [
      { file: 'baksos-2015-01', caption: 'Bakti sosial di Panti Asuhan As-Salam, rangkaian Dies Natalis pertama' },
      { file: 'baksos-2015-02', caption: 'Bersama adik-adik panti' },
      { file: 'baksos-2015-03', caption: 'Foto bersama di panti' },
    ],
  },
  {
    title: 'Berkunjung ke HIMAKOM UGM',
    slug: 'kunjungan-himakom-ugm-2015',
    year: 2015,
    photos: [
      { file: 'himakom-ugm-2015-01', caption: 'Foto bersama HMTI UNTAD dan HIMAKOM UGM', focus: [50, 70] },
      { file: 'himakom-ugm-2015-02', caption: 'Penyerahan cendera mata antarhimpunan' },
      { file: 'himakom-ugm-2015-03', caption: 'Pengurus HMTI UNTAD menyimak materi di ruang kelas' },
    ],
  },
  {
    title: 'Musyawarah Besar Pertama',
    slug: 'mubes-pertama-2015',
    year: 2015,
    photos: [
      { file: 'mubes-2015-01', caption: 'Foto bersama peserta Musyawarah Besar pertama HMTI UNTAD' },
      { file: 'mubes-2015-03', caption: 'Suasana sidang Musyawarah Besar dari atas' },
      { file: 'mubes-2015-02', caption: 'Presidium memimpin sidang' },
      { file: 'mubes-2015-04', caption: 'Penyerahan plakat serah terima jabatan ketua umum' },
      { file: 'mubes-2015-05', caption: 'Serah terima jabatan bersama dosen pendamping' },
    ],
  },
  {
    title: 'Danau Tambing',
    slug: 'danau-tambing-2015',
    year: 2015,
    photos: [
      { file: 'danau-tambing-2015-01', caption: 'Hunting foto di Danau Tambing, Desember 2015', focus: [30, 50] },
      { file: 'danau-tambing-2015-02', caption: 'Menyusuri hutan menuju Danau Tambing', focus: [60, 40] },
    ],
  },
  {
    title: 'Bina Akrab dan Penerimaan Anggota Baru 2016',
    slug: 'bina-akrab-2016',
    year: 2016,
    photos: [{ file: 'bina-akrab-2016-01', caption: 'Foto bersama peserta bina akrab dengan para dosen dan Dekan Fakultas Teknik UNTAD', focus: [50, 70] }],
  },
  {
    title: 'HMTI Cup 2016',
    slug: 'hmti-cup-2016',
    year: 2016,
    photos: [{ file: 'hmti-cup-2016-01', caption: 'Foto bersama peserta HMTI Cup 2016 di GOR Siranindi Palu', focus: [50, 65] }],
  },
  {
    title: 'Latihan Kepemimpinan 2016',
    slug: 'lk-2016',
    year: 2016,
    photos: [
      { file: 'lk-2016-02', caption: 'Foto bersama peserta Latihan Kepemimpinan di Tahura Kapopo, Ngatabaru', focus: [50, 65] },
      { file: 'lk-2016-03', caption: 'Pemateri menyampaikan materi "Membentuk Pemimpin Cerdas di Era Digital"' },
      { file: 'lk-2016-01', caption: 'Sesi materi malam hari' },
    ],
  },
  {
    title: 'Aksi Sosial Bersama 2017',
    slug: 'aksi-sosial-bersama-2017',
    year: 2017,
    photos: [
      { file: 'asb-2017-02', caption: 'Aksi Sosial Bersama bertema "Lingkungan Bersih, Hidupku Sehat" di SD Inpres 1 Kawatuna, 22 April 2017' },
      { file: 'asb-2017-01', caption: 'Menanam pohon bersama siswa SD Inpres 1 Kawatuna' },
      { file: 'asb-2017-03', caption: 'Senam pagi bersama siswa sebelum kegiatan dimulai' },
    ],
  },
  {
    title: 'HMTI Peduli Lingkungan 2017',
    slug: 'hmti-peduli-lingkungan-2017',
    year: 2017,
    photos: [
      { file: 'peduli-lingkungan-2017-03', caption: 'Foto bersama warga Desa Kavatuna, "Plant a tree, Save the earth", 19 Mei 2017', focus: [50, 60] },
      { file: 'peduli-lingkungan-2017-01', caption: 'Membawa bibit pohon untuk ditanam' },
      { file: 'peduli-lingkungan-2017-02', caption: 'Menanam bibit pohon di Desa Kavatuna' },
    ],
  },
  {
    title: 'Dies Natalis ke-3',
    slug: 'dies-natalis-3-2017',
    year: 2017,
    photos: [
      { file: 'dies-3-2017-02', caption: 'Foto bersama di depan backdrop Dies Natalis ke-3, "Being a Smart Organization, Religious and Caring for Nation"' },
      { file: 'dies-3-2017-03', caption: 'Berfoto di backdrop Dies Natalis ke-3, Cafe Mawar, 20 Mei 2017' },
      { file: 'dies-3-2017-04', caption: 'Foto bersama dengan logo HMTI di photo booth' },
      { file: 'dies-3-2017-01', caption: 'Kebersamaan di malam Dies Natalis ke-3' },
    ],
  },
  {
    title: 'Kunjungan dan Sharing ke HMIF FILKOM UB',
    slug: 'kunjungan-hmif-ub-2017',
    year: 2017,
    photos: [
      { file: 'hmif-ub-2017-02', caption: 'Foto bersama HMTI FT-UNTAD dan HMIF FILKOM Universitas Brawijaya, 30 Juli 2017', focus: [50, 55] },
      { file: 'hmif-ub-2017-03', caption: 'Penyerahan cendera mata antarhimpunan' },
      { file: 'hmif-ub-2017-04', caption: 'Sesi sharing di sekretariat HMIF' },
      { file: 'hmif-ub-2017-05', caption: 'Bertukar pengalaman mengelola himpunan' },
      { file: 'hmif-ub-2017-01', caption: 'Kunjungan & Sharing HMTI FT-UNTAD dan HMIF FILKOM-UB' },
    ],
  },
  {
    title: 'MTQ Mahasiswa Nasional XV 2017',
    slug: 'mtq-mahasiswa-nasional-2017',
    year: 2017,
    photos: [
      { file: 'mtq-2017-02', caption: 'Tim Universitas Tadulako bidang Desain Aplikasi Komputer Al-Qur\'an mempresentasikan AR-SHALAT, panduan shalat berbasis augmented reality' },
      { file: 'mtq-2017-01', caption: 'Presentasi di Auditorium Fakultas Teknik Universitas Brawijaya, Malang' },
    ],
  },
]

const payload = await getPayload({ config })
for (const a of ALBUMS) {
  const photos: { image: number; caption: string }[] = []
  for (const p of a.photos) {
    const found = (await payload.find({ collection: 'media', where: { filename: { like: p.file } }, limit: 1, depth: 0 })).docs[0]
    const focal = p.focus ? { focalX: p.focus[0], focalY: p.focus[1] } : {}
    const data = { alt: `${a.title}: ${p.caption}`, ...focal }
    const media = found
      ? await payload.update({ collection: 'media', id: found.id, data })
      : await payload.create({ collection: 'media', data, filePath: path.resolve(DIR, `${p.file}.jpg`) })
    photos.push({ image: media.id as number, caption: p.caption })
  }
  const data = { title: a.title, slug: a.slug, year: a.year, cover: photos[0].image, photos }
  const existing = (await payload.find({ collection: 'albums', where: { slug: { equals: a.slug } }, limit: 1, depth: 0 })).docs[0]
  const album = existing ? await payload.update({ collection: 'albums', id: existing.id, data }) : await payload.create({ collection: 'albums', data })
  console.log(`Album ${a.year} "${album.title}": ${photos.length} foto.`)
}
process.exit(0)
