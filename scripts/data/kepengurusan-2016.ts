/**
 * Susunan kepengurusan 2016 dari Keputusan Dekan Fakultas Teknik UNTAD No. 040/UN28.1.31/KM/2016 (8 Januari 2016).
 * Nomor stambuk (NIM) tidak dimasukkan; hanya angkatannya yang dibaca dari stambuk.
 * Divisi 2016 berbeda dari struktur sekarang; Kesekretariatan dan Kaderisasi memakai departemen yang sudah ada,
 * sisanya departemen lama (DEPT_LAMA_2016) yang tidak tampil di menu karena tidak punya anggota pada periode aktif.
 * Dua anggota Sosial dan Aspirasi (stambuk 15 076 dan 15 086) belum dimasukkan: namanya tidak terbaca di pindaian SK.
 */
type Row = [name: string, angkatan?: number]

/** Penanggung jawab (Dr. Zeffitni, M.T.) tidak dimasukkan karena bukan jabatan pembina. */
export const PEMBINA_2016: Row[] = [['Yusuf Anshori, S.T., M.T.'], ['Deny Wiria Nugraha, S.T., M.Eng.']]

export const DE_2016: [position: string, ...Row][] = [
  ['ketua', 'Abd. Tasrief S. Saud', 2013],
  ['ketua1', 'Moh. Azhar Ayyub', 2013],
  ['ketua2', 'Akhmad Abd. Rohman', 2013],
  ['sekum', 'Rio Aljerro Saerang', 2014],
  ['bendum', 'Afrilin Senolinggi', 2014],
]

export const DEPT_LAMA_2016 = [
  { slug: 'minat-bakat', name: 'Minat dan Bakat', group: 'internal', order: 101 },
  { slug: 'dana-usaha', name: 'Dana dan Usaha', group: 'eksternal', order: 102 },
  { slug: 'keprofesian-skill', name: 'Keprofesian dan Skill', group: 'internal', order: 103 },
  { slug: 'sosial-aspirasi', name: 'Sosial dan Aspirasi', group: 'eksternal', order: 104 },
  { slug: 'kerohanian', name: 'Kerohanian', group: 'internal', order: 105 },
] as const

/** Urutan mengikuti SK. Baris pertama tiap divisi = koordinator. */
export const DEPT_2016: Record<string, Row[]> = {
  'minat-bakat': [
    ['Moh. Dadang Anshari', 2014],
    ['Rijalil Maqbul', 2014],
    ['Aulia Fidiana', 2014],
    ['Dwi Pasca Nursanti', 2014],
    ['Ifkirianto', 2014],
    ['M. Yusuf Mustaman', 2015],
    ['Muh. Nur Rahmat', 2015],
    ['Rizky Hermawan P.', 2015],
    ['Muhammad Sudarsono', 2015],
    ['Jeane Vera R.', 2015],
    ['Mawaddah', 2015],
    ['Fitrianingsih', 2015],
  ],
  'dana-usaha': [
    ['Rezkiya Aklana Putri', 2014],
    ['Agung Arif Budiman', 2014],
    ['Ahmad Satria', 2014],
    ['Musverayanti', 2014],
    ['Mahatir Bohari', 2014],
    ['Izzul Chair', 2015],
    ['Amalia Magfirah', 2015],
    ['Farhan', 2015],
    ['Julian Wibawa Putra', 2015],
    ['Moh. Tasrif Kandupi', 2015],
    ['Dyah Ayu N.', 2015],
    ['Moh. Iqbal', 2015],
  ],
  kesekretariatan: [
    ['Isnawati', 2014],
    ['Marolop Adhiguna', 2014],
    ['Salmiati', 2014],
    ['Nurhasni', 2014],
    ['Affan Arfiansyah', 2014],
    ['Rifky Dirgantara', 2015],
    ['Moh. Rizky', 2015],
    ['Egi Midi Syahrani', 2015],
    ['Widya Sagita', 2015],
    ['Siti Uyun Mubarak', 2015],
    ['Andi Muamar R.', 2015],
    ['Cholifah Zikriani', 2015],
  ],
  'keprofesian-skill': [
    ['Angki', 2014],
    ['Ayu Wardana', 2014],
    ['Muh. Faisal Azhary', 2014],
    ['Ahmad', 2014],
    ['Reza Novikar', 2014],
    ['Moh. Agus Wahyudhi', 2015],
    ['Zulkifli', 2015],
    ['Azizah Rahmaniah', 2015],
    ['Restu Anggara P. Jr.', 2015],
    ['Kurnia Sandy', 2015],
    ['Iffah Nisriina', 2015],
    ['Risky Swingly Rori', 2015],
  ],
  'sosial-aspirasi': [
    ['Afandy Wibowo', 2014],
    ['Moh. Bheni Abbas', 2014],
    ['Abdul Rahim', 2014],
    ['Niluh Widiantari', 2014],
    ['Fajrul Agung Putra', 2015],
    ['Renaldy Heward Fritz', 2015],
    ['Aditya Anriyanto', 2015],
    ['Muh. Rizki', 2015],
    ['Andipa Batara Putra', 2015],
  ],
  kaderisasi: [
    ['Arief Wangsyah', 2014],
    ['Yohanes Saputro', 2014],
    ['Achmad Firdaus', 2014],
    ['Maghfirat', 2014],
    ['Moh. Fathul Bahri', 2015],
    ['Mahindra Widyanata', 2015],
    ['Olivia Dewi Aruni', 2015],
    ['Angellica Chandra', 2015],
    ['Moh. Dzunnurain', 2015],
    ['Suci Nurhadisya', 2015],
    ['Sri Aulia Zadar', 2015],
  ],
  kerohanian: [
    ['Munawir', 2014],
    ['Ananta Fikar Perdana', 2014],
    ['Vira Amaliyah', 2014],
    ['Trisya Faradila', 2014],
    ['Asriani Anwar', 2015],
    ['Vivi Patriah', 2015],
    ['Ari Kalatiku', 2015],
    ['Andi Meytia Wulan S.', 2015],
    ['Ardi Pradana', 2015],
    ['Irfan Saputra', 2015],
    ['Ramadani Susanto', 2015],
  ],
}

export const BPO_2016: Row[] = []
