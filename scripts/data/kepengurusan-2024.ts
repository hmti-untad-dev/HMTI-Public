/**
 * Susunan kepengurusan 2024 dari Keputusan Rektor UNTAD No. 899/UN28/PD/2024 (26 Februari 2024). Kabinet 2024 sengaja
 * dikosongkan. Nomor stambuk (NIM) tidak dimasukkan; hanya angkatannya yang dibaca dari stambuk.
 * Nama departemen 2024 di SK: Kewirausahaan = ekonomi-kreatif, Kreatifitas = rinoya.
 * Ejaan nama mengikuti SK, kecuali orang yang sudah ada di data (mis. "Moh Afdal Maedja") agar orangnya sama.
 */
type Row = [name: string, angkatan?: number]

export const PEMBINA_2024: Row[] = [['Septiano Anggun Pratama, M.Kom'], ['Josua Crishan Mintamanis, S.Kom., M.T.']]

export const DE_2024: [position: string, ...Row][] = [
  ['ketua', 'Muammar Arianto', 2021],
  ['ketua1', 'Syarif Mohammad Syakur', 2021],
  ['ketua2', 'Muh. Ikra Nur Satya', 2021],
  ['sekum', 'Melsy Patricia Anggelina. E', 2021],
  ['bendum', 'Sahron Angelin Ihalauw', 2021],
]

/** Baris pertama tiap departemen = koordinator. */
export const DEPT_2024: Record<string, Row[]> = {
  'ekonomi-kreatif': [
    ['Aulia Intan Prasasti', 2021],
    ['Adelia Cesar', 2022],
    ['Miftahul Zannah', 2022],
    ['Rizky Ardiansyah', 2022],
    ['Ahmad Thaifur', 2022],
    ['Olifiana', 2022],
    ['Dian Meldayani', 2022],
    ['Sitti Nispa', 2022],
  ],
  intelektual: [
    ['Muhammad Fajrin Aljabar', 2021],
    ['Rizka Annisa', 2022],
    ['Muhamad Fudhail', 2022],
    ['Nyoman Dwipa', 2022],
    ['Muhammad Farhan Saleh', 2022],
    ['Andi Albukhari Fachrurrozi', 2022],
  ],
  kesekretariatan: [
    ['Siti Fajriah', 2021],
    ['Siti Nuraini Maitala', 2021],
    ['Royan Alqois', 2021],
    ['Nurul Aprilia', 2022],
    ['Moh Afdal Maedja', 2022],
    ['Sophia Imawaty', 2022],
    ['Reza Aldino', 2022],
    ['Rizka Filardi Toliz', 2023],
    ['Sofia Qatrunnada', 2023],
  ],
  humas: [
    ['Moh. Fadi Fauzan Al-Farizi', 2021],
    ['Aril S', 2022],
    ['Andi Amanda Andi Tallagu', 2022],
    ['Abdiansyah Ampaka', 2022],
    ['Hajera', 2023],
    ['Andi Muhammad Fayyadh', 2023],
  ],
  rinoya: [
    ['Edward Crysanthus Jefta G.', 2021],
    ['Vidya Az Zahra', 2021],
    ['Akbar Tawil', 2021],
    ['Dimaz Anugrahman Yusuf', 2022],
    ['Moh Risky Mardjuku', 2022],
    ['Aisyah Nabila Rahmawati', 2022],
    ['Ahmad Afil', 2022],
    ['Muhammad Fitrah Wibawa', 2022],
    ['Pradigta', 2022],
  ],
  kaderisasi: [
    ['Maftuh Ahnan Saing', 2021],
    ['Ari Pratama', 2021],
    ['Irma Sitti Rahma', 2022],
    ['Hairul', 2022],
    ['Anugrah Ahmad Wiranto', 2023],
  ],
}

export const BPO_2024: Row[] = [
  ['Putri Aisyah Nigtung', 2020],
  ['Muhammad Taufik Saleh', 2020],
  ['Andi Muhammad Faqih Fajar', 2020],
]
