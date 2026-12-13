/**
 * Susunan kepengurusan 2023 dari Keputusan Rektor UNTAD No. 6049/UN28/PD/2023 (19 Mei 2023), berlaku 3 Januari
 * sampai 31 Desember 2023. Nomor stambuk (NIM) tidak dimasukkan; hanya angkatannya yang dibaca dari stambuk.
 * Nama departemen di SK: Kewirausahaan = ekonomi-kreatif, Kreatifitas = rinoya.
 * Ejaan nama mengikuti SK, kecuali orang yang sudah ada di data agar orangnya sama:
 * "Sahron Angelina Ihalauw" -> "Sahron Angelin Ihalauw", "Putri Aisyah Ngitung" -> "Putri Aisyah Nigtung" (ejaan SK 2024).
 */
type Row = [name: string, angkatan?: number]

export const PEMBINA_2023: Row[] = [['Ir. Syahrullah, S.Kom., M.Kom.'], ['Josua Crishan Mintamanis, S.Kom., M.T.']]

export const DE_2023: [position: string, ...Row][] = [
  ['ketua', 'Muhammad Taufik Saleh', 2020],
  ['ketua1', 'Khairul Insan Karim', 2020],
  ['ketua2', 'Muhammad Syahrial Marasobu', 2020],
  ['sekum', 'Murtafiatun Darojah', 2020],
  ['bendum', 'Putri Aisyah Nigtung', 2020],
]

/** Baris pertama tiap departemen = koordinator. */
export const DEPT_2023: Record<string, Row[]> = {
  'ekonomi-kreatif': [
    ['Nurul Fajriah', 2020],
    ['Budi Agung Fajariyanto', 2021],
    ['Niluh Nia Devi', 2021],
    ['Zulfikar', 2021],
    ['Sahron Angelin Ihalauw', 2021],
    ['Dita Widiyanti Setiawan', 2021],
    ['Faiqah Ferarista Hamu', 2021],
  ],
  intelektual: [
    ['Dwiki Hardinanditya', 2020],
    ['Abib Raifmuaffah Ihwan', 2021],
    ['Indah Rizki Rahmawati', 2021],
    ['Andi Nirina Nursiana Zasqia', 2021],
    ['Muhammad Fajrin Aljabar', 2021],
    ['Wahyudi Mansyur', 2021],
    ['Isra Septia Cahyani', 2021],
  ],
  kesekretariatan: [
    ['Ilham Abdillah Sani', 2020],
    ['Imam Zaid Azizi', 2020],
    ['Naufal Syafiq Hambali', 2021],
    ['Afifa Wulandari', 2021],
    ['Yunita Anggeraini', 2021],
    ['Indira Yulianti', 2021],
    ['Aisyah Rahmadani Pohontu', 2021],
    ['Hijra S. Otji', 2021],
  ],
  humas: [
    ['Parhan Pauji Salim', 2020],
    ['Munawir', 2021],
    ['Syarif Mohammad Syakur', 2021],
    ['Rivaldi Sabala', 2021],
    ['Wahid Radikal Akhlak', 2021],
    ['Fitri Wulandari', 2021],
  ],
  rinoya: [
    ['Yulius Laki', 2021],
    ['Tiara Aurellya Mongi', 2020],
    ['Moh. Riski Pratama', 2020],
    ['Novianti', 2021],
    ['Muhammad Ryhan', 2021],
    ['Andika Dwiyanto', 2020],
    ['Febriyadi', 2021],
    ['Andika R. Atilu', 2021],
  ],
  kaderisasi: [
    ['Syahrun Fatan Hidayah', 2020],
    ['Ade Kurnia Pratama Putra', 2019],
    ['Lena Kerianti', 2020],
    ['Muammar Arianto', 2021],
    ['Sahrul', 2021],
  ],
}

export const BPO_2023: Row[] = [
  ['Mohammad Farid Mulyadi', 2019],
  ['Fahmil', 2019],
  ['Nur Muliyana', 2019],
  ['Moh. Fauzi Rifaldi', 2019],
]
