/**
 * Mengisi komunitas binaan (data dari situs resmi programmingtadulako.com, Desember 2026, dilengkapi keterangan pengurus deck Programming Tadulako Intro 2026, dan deck Animedia Tadulako).
 * Logo: seed-assets/komunitas/<slug>.png (gitignored). Jalankan: npx payload run scripts/import-komunitas.ts
 * Aman diulang: komunitas yang namanya sudah ada dilewati.
 */
import { readFileSync, existsSync } from 'node:fs'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const COMMUNITIES = [
  {
    file: 'programming-tadulako.png',
    data: {
      name: 'Programming Tadulako',
      tagline: 'Belajar pemrograman, soft skill, dan kerja tim. #GrowTogetherWithUs',
      description:
        'Komunitas IT mahasiswa Universitas Tadulako di Palu yang berfokus pada pemrograman, khususnya web development, serta soft skill dan kerja tim. Berawal pada 2012 sebagai Web Programming Tadulako, namanya kemudian diubah agar lingkup belajarnya lebih luas.',
      focus: 'HTML, CSS, JavaScript, Git dan GitHub, Frontend dengan React, Backend dengan Golang',
      timeline: [
        '2012 | Web Programming Tadulako | Awal berdiri',
        '2019 | Fiery Hydrogen | HTML, CSS, JS, Python, Git',
        '2020 | Apollo | HTML, CSS, JS, Golang, ReactJS',
        '2021 | Voyager | HTML, CSS, JS, Git, deploy proyek',
        '2022 | Rover | HTML, CSS, JS, Git, ReactJS / Golang',
        '2023 | Astrosphere | HTML, CSS, JS, Git, ReactJS / Golang',
        '2024 | Soyuz | HTML, CSS, JS, Git, ReactJS / Golang',
        '2025 | Orion |',
      ].join('\n'),
      benefits: 'Peluang kerja, Pengetahuan dan keterampilan, Relasi',
      alumniAt: 'Garena, Lintasarta, HM Sampoerna, PT Pertamina Hulu Rokan, PT Bumi Resource Minerals, Durioo+, Tan Digital, BPBD Sulteng, UPT TIK Untad, Timedoor Academy, Telkom, Kemendikbudristek',
      audience: 'Mahasiswa Jurusan Teknologi Informasi Universitas Tadulako, terutama Program Studi Teknik Informatika dan Sistem Informasi.',
      howToJoin: 'Kelas belajar dibuka per batch setiap tahun, didampingi para mentor. Ikuti Instagram Programming Tadulako untuk info batch berikutnya.',
      website: 'https://programmingtadulako.com/',
      instagram: 'https://www.instagram.com/programming.tadulako',
      email: 'protad123@gmail.com',
      discord: 'https://discord.gg/gyBWNxAb',
      linkedin: 'https://www.linkedin.com/company/programming-tadulako',
      github: 'https://github.com/Programming-Tadulako',
      order: 1,
    },
  },
  {
    // Sumber: deck "Animedia Tadulako" dari pengurus (Desember 2026).
    file: 'animedia-tadulako.png',
    data: {
      name: 'Animedia Tadulako',
      tagline: 'Mengolah grafis menjadi karya yang menarik dan inovatif.',
      description:
        'Komunitas mahasiswa di bidang animasi dan multimedia. Anggotanya belajar mengolah grafis menjadi karya, dari dasar multimedia sampai desain 3D. Animedia Tadulako berdiri pada 2012, didirikan oleh Enggar Dwi Prihastomo, Alif Fajrin, dan pendiri lainnya.',
      focus: 'Fundamental multimedia, Videografi dan fotografi, Desain 3D, Desain UI/UX, Ilustrasi',
      timelineTitle: 'Daftar ketua',
      timeline: [
        '2012–2014 | Enggar Dwi Prihastomo',
        '2014–2016 | Ayub Aswad',
        '2016–2019 | Muh. Zhen',
        '2019–2024 | Arsadi',
        '2024–2025 | Usama',
        '2025–sekarang | Mujahid',
      ].join('\n'),
      works: 'Video MyPertamina Berbagi Ramadan, Maret 2026 | https://www.instagram.com/p/DVyd39rGRwW/',
      instagram: 'https://www.instagram.com/animediatadulako/',
      order: 2,
    },
  },
]

const payload = await getPayload({ config })

for (const c of COMMUNITIES) {
  const exists = await payload.find({ collection: 'communities', where: { name: { equals: c.data.name } }, limit: 1 })
  if (exists.totalDocs) {
    payload.logger.info(`Dilewati: ${c.data.name} sudah ada.`)
    continue
  }
  const path = `seed-assets/komunitas/${c.file}`
  let logo: number | undefined
  if (existsSync(path)) {
    const data = readFileSync(path)
    const media = await payload.create({
      collection: 'media',
      data: { alt: `Logo ${c.data.name}` },
      file: { data, mimetype: 'image/png', name: c.file, size: data.length },
    })
    logo = media.id
  }
  await payload.create({ collection: 'communities', data: { ...c.data, logo } })
  payload.logger.info(`Ditambahkan: ${c.data.name}`)
}
process.exit(0)
