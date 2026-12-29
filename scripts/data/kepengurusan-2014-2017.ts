/**
 * Susunan kepengurusan 2014 dan 2017 dari Keputusan Dekan Fakultas Teknik UNTAD:
 *   2014: No. 1541/UN28.1.31/KM/2014 (26 Agustus 2014), kepengurusan pertama himpunan, menjabat sampai akhir 2015
 *   2017: No. 1204/UN28.1.31/KM/2017 (11 April 2017)
 * Nomor stambuk tidak dimasukkan; hanya angkatannya yang dibaca dari stambuk.
 * Tidak dimasukkan: pembina 2014 (SK hanya menyebut jabatannya, tanpa nama), serta penanggung jawab dan pendamping
 * kegiatan 2017 (bukan jabatan pembina).
 * Anggota 2017 yang juga pengurus 2016 ditulis dengan ejaan data 2016 supaya dikenali sebagai orang yang sama.
 */
export type Orang = [nama: string, angkatan: number | null]
export type Divisi = { slug: string; anggota: Orang[] }
export type Susunan = { tahun: number; inti: [jabatan: string, ...Orang][]; divisi: Divisi[] }

const angkatan = (tahun: number, ...nama: string[]): Orang[] => nama.map((n) => [n, tahun])

/** Divisi yang sudah tidak ada. Tidak tampil di menu karena tidak punya anggota pada periode aktif. */
export const DIVISI_LAMA = [
  { slug: 'iptek', name: 'Ilmu Pengetahuan dan Teknologi', group: 'internal', order: 106 },
  { slug: 'kominfo', name: 'Komunikasi dan Informasi', group: 'eksternal', order: 107 },
  { slug: 'advokasi', name: 'Advokasi', group: 'internal', order: 108 },
  { slug: 'studi-aplikasi', name: 'Studi Aplikasi', group: 'internal', order: 109 },
  { slug: 'intrakelembagaan', name: 'Intrakelembagaan', group: 'internal', order: 110 },
  { slug: 'algoritma-informatika', name: 'Algoritma Informatika', group: 'internal', order: 111 },
  { slug: 'aspirasi-intelektual', name: 'Aspirasi dan Intelektual', group: 'internal', order: 112 },
] as const

/** Urutan mengikuti SK. Nama pertama tiap divisi = ketua divisi (2014) atau koordinator (2017). */
export const SUSUNAN: Susunan[] = [
  {
    tahun: 2014,
    inti: [
      ['ketua', 'Jasmin', 2012],
      ['ketua1', 'Moh. Alif Fajrin', 2012],
      ['ketua2', 'Ahmad Ali Faizin', 2012],
      ['sekum', 'Magawati Purwaningsih', 2012],
      ['wasekum', 'Dennis Tandi Limbong', 2012],
      ['bendum', 'Arfiah Bakhtiar', 2012],
    ],
    divisi: [
      { slug: 'kesekretariatan', anggota: angkatan(2012, 'Franky Nelwan', 'Prisca Sisca Vividayanti', 'Mufti Faturrahman S.', 'Thia Widya Astuti', 'Nivilia Candra', 'Prasetyaning Utari', 'Farah Nabila Meidji') },
      { slug: 'iptek', anggota: angkatan(2012, 'Enggar Dwi Prihastomo', 'Indriyani', 'Nur Anisa', 'Rieska Setiawati', 'Rendi Septiyadi', 'Nadyanti') },
      // Kewirausahaan: departemen yang sekarang bernama Ekonomi Kreatif; situs menampilkan nama lamanya untuk periode ini.
      { slug: 'ekonomi-kreatif', anggota: angkatan(2012, "Fizar Syafa'at", 'Hilda', 'Nurlaela K. Ali', 'Irma Yanti', 'Anisa Pratiwi', 'Widya') },
      // SK menulis "Raziyan Dfwi Pathan".
      { slug: 'kominfo', anggota: angkatan(2012, 'Romy Wira Bungin', 'Andika TP Sarungu', 'Ari Putra Setiadi', 'Ni Kadek Candriasih', 'Widya Mellysa', 'Raziyan Dwi Pathan') },
      { slug: 'minat-bakat', anggota: angkatan(2012, 'Lidya Tandipayuk', 'Asri Arif', 'Davied Dangari', 'Akhmad Khoerudin', 'Moh. Makbul', 'Takdir') },
      { slug: 'advokasi', anggota: angkatan(2012, 'Andi Wahyudi Romdhan', 'Chaira Ummah', 'Nur Ilmayani', 'Ardhya Adi Surya', 'Mohammad Zulfahri Sutopo') },
      { slug: 'studi-aplikasi', anggota: angkatan(2012, 'Amar Muhaimin', 'Muh. Yasin T.', 'Novri Mamalu', 'Andriyani Rahayu Lamangkana', 'Rusdiamin B.', 'Frans Solla Rante Kombong') },
    ],
  },
  {
    tahun: 2017,
    inti: [
      ['pembina', 'Yusuf Anshori, S.T., M.T.', null],
      ['ketua', 'Angki', 2014],
      ['ketua1', 'Arif Suganda', 2014],
      ['ketua2', 'Ayub Aswad', 2014],
      ['sekum', 'Dwika Fitriani', 2014],
      ['bendum', 'Isnawati', 2014],
    ],
    divisi: [
      {
        slug: 'intrakelembagaan',
        anggota: [
          // "Magfirah" di SK 2017 dianggap orang yang sama dengan "Maghfirat" di SK 2016 (angkatan sama, stambuk 2016 belum dicocokkan).
          ...angkatan(2014, 'Maghfirat', 'Afrilin Senolinggi', 'Rio Aljerro Saerang', 'Afandy Wibowo', 'Dwi Pasca Nursanti', 'Agung Arif Budiman', 'Marolop Adhiguna', 'Muh. Faisal Azhary', 'Ananta Fikar Perdana', 'Abdul Rauf Hafid', 'Mahatir Bohari'),
          ...angkatan(2015, 'Moh. Fahri Usmani', 'M. Yusuf Mustaman', 'Muh. Nur Rahmat', 'Jeane Vera R.', 'Mawaddah', 'Fitrianingsih', 'Amalia Magfirah', 'Farhan', 'Julian Wibawa Putra', 'Moh. Tasrif Kandupi', 'Angellica Chandra', 'Moh. Dzunnurain', 'Asriani Anwar', 'Vivi Patriah', 'Ramadani Susanto'),
        ],
      },
      {
        slug: 'algoritma-informatika',
        anggota: [
          ...angkatan(2014, 'Moh. Dadang Anshari', 'Nurhasni', 'Arief Wangsyah', 'Yohanes Saputro', 'Achmad Firdaus', 'Ferry Achmad', 'Affan Arfiansyah', 'Reza Novikar'),
          ...angkatan(2015, 'Rizky Hermawan P.', 'Moh. Iqbal', 'Egi Midi Syahrani', 'Widya Sagita', 'Siti Uyun Mubarak', 'Azizah Rahmaniah', 'Iffah Nisriina', 'Renaldy Heward Fritz', 'Aditya Anriyanto', 'Siti Rahmawati Maadi'),
        ],
      },
      {
        slug: 'aspirasi-intelektual',
        anggota: angkatan(2015, 'Rifky Dirgantara', 'Muh. Zhen', 'Izzul Chair', 'Moh. Rizky', 'Andi Muamar R.', 'Cholifah Zikriani', 'Moh. Agus Wahyudhi', 'Zulkifli', 'Restu Anggara P. Jr.', 'Fajrul Agung Putra', 'Winnie Maharani', 'Muhammad Masykur', 'Andipa Batara Putra', 'Moh. Fathul Bahri', 'Mahindra Widyanata', 'Olivia Dewi Aruni', 'Muh. Gifari', 'Saffana Diana', 'Farhatushalihah', 'Ari Kalatiku', 'Andi Meytia Wulan S.', 'Irfan Saputra'),
      },
      {
        slug: 'ekonomi-kreatif',
        anggota: [
          ...angkatan(2014, 'Rezkiya Aklana Putri', 'Rijalil Maqbul', 'Aulia Fidiana', 'Ahmad Satria', 'Musverayanti', 'Salmiati', 'Ayu Wardana', 'Ahmad', 'Moh. Bheni Abbas', 'Abdul Rahim', 'Niluh Widiantari', 'Vira Amaliyah', 'Trisya Faradila', 'Ifkirianto'),
          ...angkatan(2015, 'Kurnia Sandy', 'Risky Swingly Rori', 'Ince Muh. Abdullah', 'Abdul Murad', 'Fikky Tri Rifandi', 'Ardi Pradana'),
        ],
      },
    ],
  },
]
