/**
 * Prestasi mahasiswa dari poster HMTI (Desember 2026). Foto = poster Instagram utuh, apa adanya.
 *   npx payload run scripts/prestasi-2026-12.ts -- /alamat/folder-foto
 * Aman diulang: prestasi yang judul, tahun, dan peringkatnya sudah ada dilewati. Nama peraih hanya ada di gambar;
 * kolom "Tim / peraih" dibiarkan kosong karena ikut terbaca lewat API publik.
 */
import path from 'node:path'

import { getPayload } from 'payload'

import config from '../src/payload.config'

type Item = { title: string; rank?: string; level?: 'kampus' | 'regional' | 'nasional' | 'internasional'; year: number; photo?: string; featured?: boolean }

const ITEMS: Item[] = [
  { title: 'Kontes Robot ABU Indonesia (KRAI) 2026', rank: 'Penghargaan Spirit Terbaik', level: 'nasional', year: 2026, photo: 'krai-2026', featured: true },
  { title: 'Pekan Seni Mahasiswa Nasional (Peksiminas) XVIII, Pop Solo Putra', rank: '7 Terbaik', level: 'nasional', year: 2026, photo: 'peksiminas-2026', featured: true },
  { title: 'Lomba Inovasi Award Kota Palu 2026, kategori Teknologi Tepat Guna', level: 'regional', year: 2026, photo: 'inovasi-award-palu-2026' },
  { title: 'Lomba Inovasi BRIDA Sulteng 2026: Clever Labs, Sistem Pemantauan dan Manajemen Data', rank: 'Peringkat 1', level: 'regional', year: 2026, photo: 'brida-sulteng-2026' },
  { title: 'Student Research Training 2026, Fuzhou University, Tiongkok', rank: 'Peserta program', level: 'internasional', year: 2026, photo: 'fuzhou-2026' },
  { title: 'Road Safety Innovation Competition Tadulako 2025: SIGMA (Sistem Integrasi Kantuk Mata)', rank: 'Juara 1', level: 'regional', year: 2025, photo: 'road-safety-2025-sigma', featured: true },
  { title: 'Road Safety Innovation Competition Tadulako 2025: Sensor Lidar untuk Deteksi Blind Spot Kendaraan Berat', rank: 'Juara 2', level: 'regional', year: 2025, photo: 'road-safety-2025-lidar' },
  { title: 'East Indonesia Robot Contest 2025, Robot Sumo', rank: 'Juara 1 dan Juara 3', level: 'regional', year: 2025, photo: 'eirc-2025', featured: true },
  { title: 'I-JAMSIIX 2025, UiTM Malaysia (daring): Large Language Model for Website-Based Academic Digital Assistant Systems', rank: 'Silver Award', level: 'internasional', year: 2025, photo: 'ijamsiix-2025-llm' },
  { title: 'I-JAMSIIX 2025, UiTM Malaysia (daring): Eco Point, Digital Platform for Waste Exchange with a Point-Based System', rank: 'Silver Award', level: 'internasional', year: 2025, photo: 'ijamsiix-2025-ecopoint' },
  { title: 'I-JAMSIIX 2025, UiTM Malaysia (daring): AI-Powered Web Application for Automated Fake News Detection', rank: 'Silver Award', level: 'internasional', year: 2025, photo: 'ijamsiix-2025-fakenews' },
  { title: 'Lomba Video Edukasi Fin Expo, Bulan Inklusi Keuangan (BIK) 2025, OJK Sulawesi Tengah', rank: 'Juara 3', level: 'regional', year: 2025, photo: 'fin-expo-2025' },
  { title: 'PKM Riset Eksakta (PKM-RE) 2025: Begonia wilemii sebagai Upaya Pengobatan HIV', rank: 'Lolos pendanaan', level: 'nasional', year: 2025, photo: 'pkm-re-2025' },
  { title: 'PPK Ormawa 2025, Tim HMTI UNTAD', rank: 'Lolos seleksi universitas', level: 'kampus', year: 2025, photo: 'ppk-ormawa-2025' },
  { title: 'Inovasi Award Tingkat Masyarakat Kota Palu 2025', rank: '10 Besar', level: 'regional', year: 2025, photo: 'inovasi-award-palu-2025' },
  { title: 'GEMASTIK XII 2019, bidang Smart City', rank: 'Most Inspiring Team', level: 'nasional', year: 2019, photo: 'gemastik-2019' },
]

const folder = process.argv.at(-1) ?? ''
if (!path.isAbsolute(folder)) throw new Error('Sebutkan alamat lengkap folder foto.')

const payload = await getPayload({ config })
for (const { photo, ...data } of ITEMS) {
  const { totalDocs } = await payload.count({ collection: 'achievements', where: { and: [{ title: { equals: data.title } }, { year: { equals: data.year } }, { rank: data.rank ? { equals: data.rank } : { exists: false } }] } })
  if (totalDocs) continue
  const media = photo ? await payload.create({ collection: 'media', data: { alt: `Poster ucapan selamat: ${data.title}` }, filePath: path.join(folder, `prestasi-${photo}.webp`) }) : null
  await payload.create({ collection: 'achievements', data: { ...data, proof: media?.id } })
  console.log('Ditambah:', data.title)
}
process.exit(0)
