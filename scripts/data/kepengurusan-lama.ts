/**
 * Susunan kepengurusan 2014 dan 2017–2022. 2014 dan 2017 dari Keputusan Dekan Fakultas Teknik UNTAD:
 *   2014: No. 1541/UN28.1.31/KM/2014 (26 Agustus 2014), kepengurusan pertama himpunan, menjabat sampai akhir 2015
 *   2017: No. 1204/UN28.1.31/KM/2017 (11 April 2017)
 * Nomor stambuk tidak dimasukkan; hanya angkatannya yang dibaca dari stambuk.
 * Tidak dimasukkan: pembina 2014 (SK hanya menyebut jabatannya, tanpa nama), serta penanggung jawab dan pendamping
 * kegiatan 2017 (bukan jabatan pembina).
 * 2018, 2021, 2022: inti dan koordinator dari halaman susunan di LPJ kepengurusan; anggota departemen adalah penanggung
 *   jawab program kerja yang tertulis di LPJ, jadi daftarnya bisa belum lengkap.
 * 2019: baru Ketua Umum (dari proposal Algomatik V). 2020: lampiran permohonan SK, 20 Mei 2020.
 * Angkatan `null` = tidak tertulis di sumber dan belum bisa dipastikan.
 * Anggota 2017 yang juga pengurus 2016 ditulis dengan ejaan data 2016 supaya dikenali sebagai orang yang sama.
 */
export type Orang = [nama: string, angkatan: number | null]
export type Divisi = { slug: string; anggota: Orang[] }
export type Susunan = { tahun: number; visi?: string; misi?: string[]; inti: [jabatan: string, ...Orang][]; divisi: Divisi[] }

const angkatan = (tahun: number | null, ...nama: string[]): Orang[] => nama.map((n) => [n, tahun])

/** Divisi yang sudah tidak ada. Tidak tampil di menu karena tidak punya anggota pada periode aktif. */
export const DIVISI_LAMA = [
  { slug: 'iptek', name: 'Ilmu Pengetahuan dan Teknologi', group: 'internal', order: 106 },
  { slug: 'kominfo', name: 'Komunikasi dan Informasi', group: 'eksternal', order: 107 },
  { slug: 'advokasi', name: 'Advokasi', group: 'internal', order: 108 },
  { slug: 'studi-aplikasi', name: 'Studi Aplikasi', group: 'internal', order: 109 },
  { slug: 'intrakelembagaan', name: 'Intrakelembagaan', group: 'internal', order: 110 },
  { slug: 'algoritma-informatika', name: 'Algoritma Informatika', group: 'internal', order: 111 },
  { slug: 'aspirasi-intelektual', name: 'Aspirasi dan Intelektual', group: 'internal', order: 112 },
  { slug: 'medinfo', name: 'Medinfo', group: 'eksternal', order: 113 },
  { slug: 'kesejahteraan-anggota', name: 'Kesejahteraan Anggota', group: 'internal', order: 114 },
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
  {
    tahun: 2018,
    visi: 'Mewujudkan Himpunan Mahasiswa Teknik Informatika (HMTI UNTAD) menjadi organisasi yang solid dan kreatif.',
    misi: [
      'Menjalankan kegiatan yang meningkatkan komunikasi dan interaksi antar anggota HMTI UNTAD.',
      'Mengadakan kegiatan yang dapat menghilangkan kesenjangan antar anggota HMTI UNTAD.',
      'Meningkatkan komunikasi dan interaksi yang positif terhadap calon anggota muda HMTI UNTAD.',
    ],
    inti: [
      ['ketua', 'Moh. Fathul Bahri', 2015],
      ['ketua1', 'Muh. Gifari', 2015],
      ['ketua2', 'Moh. Iqbal', 2015],
      ['sekum', 'Rifky Dirgantara', 2015],
      ['bendum', 'Winnie Maharani', 2015],
    ],
    divisi: [
      // LPJ hanya menulis "Maulana"; belum dipastikan apakah ini Maulana Syamsuri.
      {
        slug: 'ekonomi-kreatif',
        anggota: [
          ...angkatan(2015, 'Sri Aulia Zadar', 'Saffana Diana'),
          ...angkatan(2016, 'Sandra', 'Maulana', 'Amalya Magfira'),
        ],
      },
      {
        slug: 'intrakelembagaan',
        anggota: [
          ...angkatan(2015, 'Aditya Anriyanto', 'Egi Midi Syahrani'),
          ...angkatan(2016, 'Hayady'),
        ],
      },
      {
        slug: 'intelektual',
        anggota: [
          ...angkatan(2015, 'Restu Anggara P. Jr.', 'Siti Uyun Mubarak', 'Mahindra Widyanata', 'Rizky Hermawan P.'),
          ...angkatan(2016, 'Julianto'),
          ...angkatan(null, 'Satria'),
        ],
      },
      {
        slug: 'medinfo',
        anggota: [
          ...angkatan(2015, 'Azizah Rahmaniah', 'Andi Meytia Wulan S.', 'Iffah Nisriina'),
          ...angkatan(null, 'Muh. Fachry Haswanto'),
        ],
      },
      {
        slug: 'humas',
        anggota: [
          ...angkatan(2015, 'Moh. Rizky', 'Ari Kalatiku', 'Renaldy Heward Fritz'),
          ...angkatan(null, 'Diki Wahyudi'),
        ],
      },
    ],
  },
  {
    tahun: 2019,
    inti: [
      ['ketua', 'Maulana Syamsuri', 2016],
    ],
    divisi: [],
  },
  {
    tahun: 2020,
    inti: [
      ['pembina', 'Dr. Ir. Anita Ahmad Kasim, S.Kom., M.Cs., IPM', null],
      ['pembina', 'Fizar Syafaat, S.Kom., M.Kom', null],
      ['ketua', 'Vahriansyah H.S', 2017],
      ['ketua1', 'Alfandi Timorti Pabara', 2017],
      ['ketua2', 'Achmad Rifaldi', 2017],
      ['sekum', 'Herdianto Ladania', 2017],
      ['bendum', 'Nurlindah', 2017],
    ],
    divisi: [
      {
        slug: 'ekonomi-kreatif',
        anggota: [
          ...angkatan(2017, 'Fikria Muh. Rais', 'Syafira Imsani', 'Rismayanti', 'Hawarti Abdullah', 'Yayang Febrina', 'Kadek Budi Astrawan', 'Ahmad Farhan', 'Imam Hidayat Narsen'),
          ...angkatan(2018, 'Ni Putu Ayu P.', 'Salmiyanti', 'Apriani A. Lawasa', 'Irwan Irvan', 'Ririn Safitri', 'Dhea Farania'),
        ],
      },
      {
        slug: 'intelektual',
        anggota: [
          ...angkatan(2017, 'Chandra Setiawan', 'Aksan', 'Fardi', 'Hamdana'),
          ...angkatan(2018, 'Nurlaelah', 'Abd. Rachim I Butolo', 'Srinovsartika', 'Ajeng Triningrum', 'Elsi Zeheskiel Balla', 'M. Aldi Aprianto', 'Andi Sri Wahyumi', 'Abi Abdillah M.', 'Mentari Fika Dwiyanti', 'Ifandi', 'Jiran Muhammad'),
        ],
      },
      {
        slug: 'kesekretariatan',
        anggota: [
          ...angkatan(2017, 'Muhammad Ihsan', 'Sri Wulandari', 'Meri Kristina T.', 'Monica Sonia', 'Gayuh Laksono'),
          ...angkatan(2018, 'I Made Adi Gunawan', 'Enndah Islammiati W.', 'Arya Dwi Pranata', 'Nurul Munauwarah', 'Didi Rahmat', 'Winda Sri Wulandari', 'Dini Rahmasari', 'Teguh Pamungkas L.', 'Richard Henry Sollu', 'Hardianti'),
        ],
      },
      {
        slug: 'humas',
        anggota: [
          ...angkatan(2017, 'Arsadi', 'Fariz Yusril Ardian', 'Fadli Nur Zaman', 'Moh. Nur M. Tahir', 'Siti Nurul Azizah S.'),
          ...angkatan(2018, 'Maulidia Susanti', 'Rara Almaidah', 'Fadel Mohamad R.', 'Wahyudin Maela', 'Maria Chrisva Baby Julyanti', 'Rudditha Imelia Cikitha', 'I Ketut Asvindo'),
        ],
      },
      {
        slug: 'kesejahteraan-anggota',
        anggota: [
          ...angkatan(2017, 'Mohammad Tri Putra', "Ni'matul Hasanah", 'Hidayat Sangia', 'Muh. Arjun', 'Muhammad Rifqi M.', 'Gilang Indrawan P.', 'Muh. Fadel Al Fath'),
          ...angkatan(2018, 'Moh. Abied Rabbani', 'Muhamad Syahrul', 'Hasna', 'Nadila Safitri', 'Andi Nurhaliza'),
        ],
      },
    ],
  },
  {
    tahun: 2021,
    visi: 'Menjadikan HMTI UNTAD yang solidaritas, berintegritas (loyalitas), dan profesional.',
    misi: [
      'Mempererat hubungan antarsesama anggota HMTI UNTAD.',
      'Mewadahi dan menjalankan aspirasi anggota HMTI UNTAD.',
      'Meningkatkan kinerja himpunan dengan sikap kebersamaan dan bertanggung jawab.',
    ],
    inti: [
      ['ketua', 'Zanadine Sultan', 2018],
      ['ketua1', 'Moh. Abied Rabbani', 2018],
      ['ketua2', 'Muhamad Syahrul', 2018],
      ['sekum', 'Mentari Fika Dwiyanti', 2018],
      ['bendum', 'Nurul Munauwarah', 2018],
    ],
    divisi: [
      {
        slug: 'intelektual',
        anggota: [
          ...angkatan(2018, 'Abd. Rachim I Butolo', 'Elsi Zeheskiel Balla', 'Nael Amany', 'Moh. Afdal', 'Tasya Syifa'),
          ...angkatan(2019, 'Fahmil', 'M. Abyzar', 'Chrissavelin Anastasya', 'Isnaeni Mutiya Pibete', 'Adnan Maulana Ibrahim', 'Mohammad Farid Mulyadi', 'Aema Wardana', 'Ayu Anita', 'Nur Salsabila Lacabo', 'Dian Bramana Putra'),
          ...angkatan(null, 'Moh. Rezki'),
        ],
      },
      {
        slug: 'kesekretariatan',
        anggota: [
          ...angkatan(2018, 'Dini Rahmasari', 'Ajeng Triningrum', 'Srinovsartika', 'Salmiyanti', 'Abdul Harsul A. Supuinda', 'I Made Adi Gunawan', 'Andi Sri Wahyumi', 'Hardianti'),
          ...angkatan(2019, 'Ferry Rama Chandra', 'Nita Wulandari', 'I Gusti Ngurah Putu Satya Wibawa', 'Moh. Thorik Rifai', 'Enggartiasna Alifianto Harun', 'Gilang Ramadhan'),
        ],
      },
      {
        slug: 'humas',
        anggota: [
          ...angkatan(2018, 'Wahyudin Maela', 'I Nyoman Purna Maheswara', 'Rara Almaidah', 'Rudditha Imelia Cikitha', 'Maria Chrisva Baby Julyanti', 'Rillo Budiansyah', 'Maulidia Susanti'),
          ...angkatan(2019, 'Hardiana', 'Jindan', 'Akwan', 'Nurul Caesar Ardayanti', 'Alvin Christian D. T.', 'Fitra', 'Elsa Safitri', 'Moh. Fauzi Rifaldi'),
          ...angkatan(null, 'Nandana Niranjana'),
        ],
      },
      {
        slug: 'ekonomi-kreatif',
        anggota: [
          ...angkatan(2018, 'Nadila Safitri', 'Eliza Yufita Rizkika', 'Septa Putriani', 'Moh. Fauzan', 'Apriani A. Lawasa'),
          ...angkatan(2019, 'Indryani', 'Mifka', 'Achmad Aulia Akbar', 'Dian Pratama Putri'),
        ],
      },
    ],
  },
  {
    tahun: 2022,
    visi: 'Menjadikan HMTI UNTAD sebagai sebuah lembaga yang dapat mensejahterakan masyarakat baik dari segi keilmuan, kreatifitas, dan kelembagaan di dalam kekeluargaan.',
    misi: [
      'Mensejahterakan masyarakat HMTI UNTAD baik dari keterampilan ilmiah maupun public speaking dan kelembagaan.',
      'Membuat masyarakat HMTI UNTAD mampu menjalin hubungan dengan masyarakat luar dan OKFT.',
      'Memberdayakan masyarakat HMTI UNTAD hingga mampu bersaing di daerah maupun nasional.',
    ],
    inti: [
      ['ketua', 'Mohammad Farid Mulyadi', 2019],
      ['ketua1', 'Dian Bramana Putra', 2019],
      ['ketua2', 'Isnaeni Mutiya Pibete', 2019],
      ['sekum', 'Siti Fatimah', 2019],
      ['bendum', 'Nur Muliyana', 2019],
    ],
    divisi: [
      {
        slug: 'intelektual',
        anggota: [
          ...angkatan(2019, 'Fahmil', 'Niluh Putu Aprillia', 'Chrissavelin Anastasya'),
          ...angkatan(2020, 'Adjie Putra Ramadhan', 'Dwiki Hardinanditya', 'Andi Suhriani', 'Khairunnisa Fitrisha', 'Moh. Fahmi', 'Khairul Insan Karim', 'Widiarmo'),
          ...angkatan(null, 'Rezki'),
        ],
      },
      // Departemen Kreatifitas, yang sekarang bernama RINOYA; situs menampilkan nama lamanya untuk periode ini.
      {
        slug: 'rinoya',
        anggota: [
          ...angkatan(2019, 'Aema Wardana'),
          ...angkatan(2020, 'Wulan Maharani', 'Resti Amanda', 'Widianingrum', 'Moh. Irfan', 'Hairul Anwar', 'Dhivani Adhira Putri', 'Sharkia Amalia', 'Moh. Putra Satria', 'Raisa Belva Nadine'),
        ],
      },
      {
        slug: 'kesekretariatan',
        anggota: [
          ...angkatan(2019, 'Nita Wulandari', 'Nur Salsabila Lacabo', 'Dian Pratama Putri', 'Enggartiasna Alifianto Harun'),
          ...angkatan(2020, 'Murtafiatun Darojah', 'Nurul Fajriah', 'Ilham Abdillah Sani', 'Lena Kerianti', 'Khairunnisa', 'Ismawati Maida'),
        ],
      },
      {
        slug: 'humas',
        anggota: [
          ...angkatan(2019, 'Moh. Thorik Rifai', 'Aura'),
          ...angkatan(2020, 'Usama', 'Mustamin', 'Parhan Pauji Salim', 'Awan', 'Fenita', 'Rizaldi Agil', 'Jumaidil Arham', 'Aulia Izzatul Azmi'),
        ],
      },
      {
        slug: 'ekonomi-kreatif',
        anggota: [
          ...angkatan(2019, 'Priska Febrina', 'Harlin Febi Karnita', 'Ni Made Dwi Ayu Artiasih', 'Marlianti Kasim'),
          ...angkatan(2020, 'Annisa Putri Febrina', 'Rahmadian', 'Rina Kartika', 'Muamar', 'Sharil'),
        ],
      },
    ],
  },
]
