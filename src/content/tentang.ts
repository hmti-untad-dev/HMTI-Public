/**
 * Konten halaman Tentang. Sumber: AD/ART 2026, GBHO 2025, SOP 2026 (MUBES 2026) dan draft yang disetujui pengurus.
 * Teks tingkat anggaran dasar jarang berubah, jadi disimpan di kode. Visi/misi periode aktif tetap dari CMS (lihat page.tsx).
 */

/** Jargon HMTI. Dipakai bila pengaturan situs belum mengisi motto. */
export const MOTTO = 'We Make A Better Future'

/** Kredit pembuat situs, tampil di baris paling bawah footer. */
export const CREDIT = 'Dibuat oleh Nakita Semesta & kepengurusan HMTI UNTAD Kabinet All Blue periode 2026.'

export const INTRO =
  'Wadah mahasiswa program studi S1 Teknik Informatika, Fakultas Teknik, Universitas Tadulako untuk berkontribusi secara aktif, partisipatif, dan demokratis.'

export const SIAPA_KAMI = [
  'HMTI UNTAD adalah pusat koordinasi mahasiswa program studi S1 Teknik Informatika Universitas Tadulako. Himpunan ini dibentuk agar mahasiswa dapat berkumpul dan bekerja sama secara rasional, sistematis, dan terkendali untuk mencapai tujuan bersama.',
  'HMTI UNTAD juga menaungi komunitas yang dibentuk dari minat dan bakat mahasiswa, serta terbuka bekerja sama dengan individu maupun institusi yang sejalan dengan asas dan tujuannya.',
]

export const VISI_GBHO = 'Menjadikan HMTI UNTAD sebagai organisasi yang solid, berintegritas, sistematis dan profesional.'
export const MISI_GBHO = [
  'Meningkatkan mutu kualitas akademik dan non-akademik anggota HMTI UNTAD.',
  'Menjalin kerja sama dengan individu maupun instansi yang memiliki visi misi yang sama dengan HMTI UNTAD.',
  'Meningkatkan kepedulian terhadap lingkungan dan pengabdian terhadap masyarakat.',
]

export const ASAS = ['Pancasila', 'Tri Dharma Perguruan Tinggi', 'Kekeluargaan']
export const NILAI = ['Ketakwaan', 'Kekeluargaan', 'Moralis', 'Intelektual', 'Profesional', 'Kepemimpinan', 'Ketegasan']

export const TUJUAN = [
  'Wadah mahasiswa program studi S1 Teknik Informatika agar berkumpul dan bekerja sama secara rasional, sistematis, dan terkendali.',
  'Wadah yang menaungi komunitas-komunitas yang dibentuk HMTI UNTAD.',
  'Meningkatkan kualitas mahasiswa dalam bidang akademik dan non-akademik.',
  'Bekerja sama atau berkolaborasi dengan individu maupun institusi yang sesuai dengan asas dan tujuan HMTI UNTAD.',
]

export const JENJANG = [
  { name: 'Pasif', text: 'Mahasiswa program studi S1 Teknik Informatika yang telah mengikuti Pengenalan HMTI UNTAD secara resmi.' },
  { name: 'Muda', text: 'Anggota pasif yang telah melewati proses ALGOMATIK.' },
  { name: 'Biasa', text: 'Anggota muda yang telah mengikuti dan menjalankan kewajiban pada waktu yang ditentukan Dewan Eksekutif.' },
  { name: 'Demisioner', text: 'Anggota biasa yang telah selesai periode kepengurusan angkatan kadernya.' },
  { name: 'Purna', text: 'Anggota demisioner yang telah menyelesaikan masa studi di program studi S1 Teknik Informatika.' },
]

/** Badan pelaksana, tampil sebagai kartu utama di bagian Struktur. */
export const DEWAN_EKSEKUTIF = {
  name: 'Dewan Eksekutif',
  text: 'Badan yang melaksanakan program kerja sesuai GBHO dan SOP. Ketua Umum dipilih untuk masa jabatan satu tahun pada Musyawarah Besar.',
  members: ['Ketua Umum', 'Ketua I', 'Ketua II', 'Sekretaris Umum', 'Bendahara Umum', 'Koordinator Departemen'],
  href: '/kepengurusan',
  cta: 'Lihat pengurus',
}

/** Badan lain beserta hubungannya dengan Dewan Eksekutif (relation tampil sebagai label di kartu). */
export const STRUKTUR = [
  {
    name: 'Badan Pengawas Organisasi',
    short: 'BPO',
    relation: 'Mengawasi Dewan Eksekutif',
    text: 'Mengawasi kinerja Dewan Eksekutif, meminta penjelasan atas kebijakannya, dan memeriksa laporan pertanggungjawaban.',
  },
  {
    name: 'Dewan Perwakilan Angkatan',
    short: 'DPA',
    relation: 'Mengusulkan evaluasi ke Dewan Eksekutif',
    text: 'Mewakili angkatannya dalam HMTI UNTAD dan memperhatikan masalah di angkatannya. Dipilih oleh panitia bentukan Dewan Eksekutif dan dilantik pada Musyawarah Besar.',
  },
  {
    name: 'Komunitas binaan',
    short: null,
    relation: 'Dalam koordinasi HMTI UNTAD',
    text: 'Programming Tadulako dan Animedia Tadulako: unit kegiatan semi-otonom dengan struktur kerja sendiri, wadah minat dan bakat mahasiswa. Profil lengkapnya ada di bagian Komunitas binaan.',
  },
]

/*
 * Sejarah HMTI. Sumber: dokumen "Sejarah Pembentukan Himpunan Mahasiswa Teknik Informatika", presentasi
 * "Sejarah", dan "Visi dan misi" dari Ketua Umum pertama HMTI UNTAD (diterima November 2026).
 * Foto di public/sejarah/ berasal dari presentasi yang sama.
 */
export const SEJARAH_HMTI_INTRO =
  'HMTI UNTAD lahir dari inisiatif mahasiswa Teknik Informatika sendiri. Mahasiswa angkatan 2012 merumuskan alasan membentuk himpunan, lalu mengajukan permohonan ke program studi. Pada 30 Mei 2014 Rektor Universitas Tadulako menetapkan pembentukan Himpunan Mahasiswa Teknik Informatika (HMTI) pada Fakultas Teknik, dan tanggal itu kini diperingati sebagai Dies Natalis himpunan.'

export const JARGON_AWAL = 'Kami belajar, kami bekerja, dan kami membangun.'

export type Tonggak = { date: string; title: string; text: string; key?: boolean; images?: { src: string; alt: string; w: number; h: number }[] }
export const LINIMASA_HMTI: Tonggak[] = [
  { date: '13 Mei 2014', title: 'Usulan pembentukan', text: 'Atas permohonan mahasiswa, program studi menyurat untuk mengusulkan penerbitan Surat Keputusan pembentukan himpunan.' },
  {
    date: '30 Mei 2014',
    title: 'SK Rektor: HMTI resmi berdiri',
    text: 'Rektor Universitas Tadulako menetapkan pembentukan HMTI pada Fakultas Teknik, untuk mewadahi dan mempermudah koordinasi kegiatan kemahasiswaan program studi S1 Teknik Informatika.',
    key: true,
  },
  {
    date: '20 Juni 2014',
    title: 'Pemilihan ketua pertama',
    text: 'Rapat pemilihan Ketua HMTI dihadiri mahasiswa informatika angkatan 2012, perwakilan Himpunan Mahasiswa Elektro (HME), dosen informatika, dan Wakil Ketua Jurusan Teknik Elektro.',
  },
  { date: '15 Juli 2014', title: 'Permohonan SK kepengurusan', text: 'Himpunan belum memiliki kepengurusan resmi, sehingga program studi kembali menyurat untuk penerbitan SK kepengurusan.' },
  { date: '26 Agustus 2014', title: 'SK Dekan: pengurus pertama', text: 'Dekan Fakultas Teknik menetapkan pengangkatan pengurus HMTI tahun 2014, kepengurusan pertama himpunan.', key: true },
  {
    date: '2014',
    title: 'Membangun fondasi',
    text: 'Pengurus pertama menyusun AD/ART, membuat logo, merenovasi sekretariat, merancang baju PDH, dan membuat bendera himpunan.',
    images: [
      { src: '/sejarah/logo-awal.webp', alt: 'Logo HMTI di masa awal', w: 367, h: 391 },
      { src: '/sejarah/pdh.webp', alt: 'Rancangan baju PDH HMTI tampak depan dan belakang', w: 1400, h: 532 },
    ],
  },
  {
    date: '30 Mei 2015',
    title: 'Dies Natalis pertama',
    text: 'Satu tahun HMTI dirayakan dengan tema "First Step for a Better Future", dirangkai bakti sosial di Panti Asuhan As-Salam.',
    key: true,
    images: [{ src: '/sejarah/dies-5.webp', alt: 'Pengurus dan tamu berfoto di depan panggung "First Step for a Better Future", Dies Natalis pertama HMTI', w: 1000, h: 689 }],
  },
  {
    date: '25 November 2015',
    title: 'Berkunjung ke HIMAKOM UGM',
    text: 'Pengurus HMTI UNTAD berkunjung ke Himpunan Mahasiswa Komputer (HIMAKOM) Universitas Gadjah Mada: berbagi materi, berdiskusi, dan bertukar cendera mata antarhimpunan.',
    images: [
      { src: '/sejarah/ugm-1.webp', alt: 'Foto bersama HMTI UNTAD dan HIMAKOM UGM', w: 1000, h: 664 },
      { src: '/sejarah/ugm-2.webp', alt: 'Penyerahan cendera mata antara HMTI UNTAD dan HIMAKOM UGM', w: 1000, h: 669 },
      { src: '/sejarah/ugm-3.webp', alt: 'Pengurus HMTI UNTAD menyimak materi di ruang kelas UGM', w: 1000, h: 675 },
    ],
  },
  {
    date: '20 Desember 2015',
    title: 'Musyawarah Besar pertama',
    text: 'Mubes pertama HMTI bertema "Menuju Gerbang Organisasi Intelektual, Optimis, & Demokratis", ditutup dengan serah terima jabatan dari kepengurusan pertama ke kepengurusan berikutnya.',
    key: true,
    images: [
      { src: '/sejarah/mubes-1.webp', alt: 'Foto bersama peserta Musyawarah Besar pertama HMTI UNTAD', w: 1000, h: 763 },
      { src: '/sejarah/mubes-3.webp', alt: 'Suasana sidang Musyawarah Besar dari atas', w: 1000, h: 899 },
      { src: '/sejarah/mubes-4.webp', alt: 'Penyerahan plakat serah terima jabatan ketua umum', w: 1000, h: 900 },
    ],
  },
  {
    date: 'Januari 2016',
    title: 'Bina akrab dan penerimaan anggota baru',
    text: 'Anggota baru diterima lewat bina akrab di tepi pantai, didampingi dosen dan Dekan Fakultas Teknik.',
    images: [{ src: '/sejarah/bina-akrab-2016.webp', alt: 'Foto bersama peserta bina akrab dengan para dosen dan Dekan Fakultas Teknik UNTAD, 2016', w: 1000, h: 694 }],
  },
  {
    date: 'April 2016',
    title: 'HMTI Cup',
    text: 'Turnamen bulu tangkis bertema "Mempererat Kekeluargaan Melalui Semangat Olahraga" di GOR Siranindi Palu.',
    images: [{ src: '/sejarah/hmti-cup-2016.webp', alt: 'Foto bersama peserta HMTI Cup 2016 di GOR Siranindi Palu', w: 1000, h: 658 }],
  },
  {
    date: '27–28 Agustus 2016',
    title: 'Latihan Kepemimpinan',
    text: 'LK bertema "Membentuk Pemimpin Cerdas di Era Digital" di Wisata Tahura Kapopo, Ngatabaru, Kabupaten Sigi.',
    images: [
      { src: '/sejarah/lk-2016-2.webp', alt: 'Foto bersama peserta Latihan Kepemimpinan HMTI 2016 di Tahura Kapopo', w: 1000, h: 671 },
      { src: '/sejarah/lk-2016-3.webp', alt: 'Pemateri menyampaikan materi Latihan Kepemimpinan', w: 1000, h: 671 },
    ],
  },
  {
    date: '15 April 2017',
    title: 'Informatika Cup pertama',
    text: 'Pengembangan minat dan bakat bertema "Mempererat Silaturahmi dengan Semangat Sportifitas", dibuka di Lapangan Futsal FKIK UNTAD dan diikuti mahasiswa dari semua angkatan.',
  },
  {
    date: '22 April 2017',
    title: 'Aksi Sosial Bersama',
    text: 'HMTI ikut dalam Aksi Sosial Bersama bertema "Lingkungan Bersih, Hidupku Sehat" bersama berbagai komunitas dan lembaga, menanam pohon bersama siswa SD Inpres 1 Kawatuna.',
    images: [{ src: '/sejarah/asb-2017-01.webp', alt: 'Menanam pohon bersama siswa SD Inpres 1 Kawatuna pada Aksi Sosial Bersama 2017', w: 1000, h: 1000 }],
  },
  {
    date: '19 Mei 2017',
    title: 'HMTI Peduli Lingkungan',
    text: 'Bakti lingkungan "Plant a tree, Save the earth" di Desa Kavatuna, menanam bibit pohon bersama warga.',
    images: [{ src: '/sejarah/peduli-lingkungan-2017-03.webp', alt: 'Foto bersama warga Desa Kavatuna dengan spanduk HMTI Peduli Lingkungan', w: 1000, h: 700 }],
  },
  {
    date: '20 Mei 2017',
    title: 'Dies Natalis ke-3',
    text: 'Tiga tahun HMTI dirayakan di Cafe Mawar dengan tema "Being a Smart Organization, Religious and Caring for Nation", lalu disyukuri lewat buka bersama di Baruga Vatulemo pada 30 Mei 2017.',
    key: true,
    images: [{ src: '/sejarah/dies-3-2017-02.webp', alt: 'Foto bersama pengurus dan anggota pada Dies Natalis ke-3 HMTI UNTAD', w: 1000, h: 746 }],
  },
  {
    date: '30 Juli – 1 Agustus 2017',
    title: 'Kunjungan ke HMIF UB dan HMIF UMM',
    text: 'Di Malang, HMTI berkunjung dan berbagi pengalaman dengan Himpunan Mahasiswa Informatika FILKOM Universitas Brawijaya dan HMIF FT Universitas Muhammadiyah Malang, sekaligus mendukung tim UNTAD di MTQ Mahasiswa Nasional XV bidang Desain Aplikasi Komputer Al-Qur\'an lewat aplikasi AR-SHALAT.',
    images: [{ src: '/sejarah/hmif-ub-2017-02.webp', alt: 'Foto bersama HMTI FT-UNTAD dan HMIF FILKOM Universitas Brawijaya', w: 1000, h: 867 }],
  },
]

export const ALASAN_PEMBENTUKAN = [
  'Menjadi wadah mahasiswa informatika.',
  'Tempat mahasiswa berkumpul dan bekerja sama secara rasional, sistematis, dan terkendali, memanfaatkan sumber daya (dana, material, lingkungan, metode, sarana, prasarana, data) secara efisien dan efektif untuk mencapai tujuan bersama.',
  'Menjadi payung bagi komunitas-komunitas IT yang dibentuk oleh mahasiswa informatika.',
  'Meningkatkan kualitas mahasiswa dalam bidang akademik dan non-akademik.',
  'Bekerja sama dan berkolaborasi dengan himpunan dan UKM yang tergabung di OKFT.',
  'Menjadi salah satu poin pendukung akreditasi program studi informatika.',
  'Mendorong mahasiswa untuk terus melakukan perbaikan dan mempertahankan mutu yang tinggi.',
]

/** Visi dan misi periode pertama (2014), disimpan sebagai catatan sejarah. Visi-misi berjalan ada di VISI_GBHO / CMS. */
export const VISI_AWAL =
  'Mewujudkan Himpunan Mahasiswa Informatika yang harmonis berasaskan kekeluargaan dan mampu menciptakan mahasiswa yang profesional, unggul, dan kompeten secara akademik maupun non-akademik.'
export const MISI_AWAL = [
  'Menjadikan kekeluargaan yang terikat sebagai budaya HMTI.',
  'Memberikan informasi yang dibutuhkan oleh mahasiswa Informatika Tadulako.',
  'Mewadahi mahasiswa, alumni, dosen, dan karyawan dalam satu wadah guna membangun informatika yang lebih baik.',
  'Meningkatkan potensi tiap individu mahasiswa dalam bidang akademik maupun non-akademik.',
]

/** Arsip foto kegiatan 2014-2016 (polaroid di halaman Tentang). Foto 2015-2016 dari Instagram @hmtiuntad. */
export const ARSIP_AWAL = [
  { id: 'penerimaan-1', src: '/sejarah/penerimaan-1.webp', w: 800, h: 437, caption: 'Penerimaan anggota' },
  { id: 'penerimaan-2', src: '/sejarah/penerimaan-2.webp', w: 800, h: 533, caption: 'Bina akrab' },
  { id: 'penerimaan-3', src: '/sejarah/penerimaan-3.webp', w: 800, h: 477, caption: 'Materi bina akrab' },
  { id: 'dies-2', src: '/sejarah/dies-2.webp', w: 800, h: 501, caption: 'Dies Natalis ke-1' },
  { id: 'dies-3', src: '/sejarah/dies-3.webp', w: 800, h: 533, caption: 'First step, 30 Mei 2015' },
  { id: 'dies-4', src: '/sejarah/dies-4.webp', w: 800, h: 792, caption: 'Kue ulang tahun pertama' },
  { id: 'dies-1', src: '/sejarah/dies-1.webp', w: 800, h: 533, caption: 'Panggung Dies Natalis' },
  { id: 'baksos-1', src: '/sejarah/baksos-1.webp', w: 800, h: 512, caption: 'Bakti sosial As-Salam' },
  { id: 'baksos-2', src: '/sejarah/baksos-2.webp', w: 800, h: 533, caption: 'Bersama adik-adik panti' },
  { id: 'baksos-3', src: '/sejarah/baksos-3.webp', w: 800, h: 533, caption: 'Foto bersama di panti' },
  { id: 'foto-bersama', src: '/sejarah/foto-bersama.webp', w: 800, h: 533, caption: 'Foto bersama pengurus' },
  { id: 'dies-6', src: '/sejarah/dies-6.webp', w: 1000, h: 986, caption: 'Tiup lilin tahun pertama' },
  { id: 'dies-7', src: '/sejarah/dies-7.webp', w: 1000, h: 986, caption: 'Potong kue Dies Natalis' },
  { id: 'danau-tambing-2015', src: '/sejarah/danau-tambing-2015.webp', w: 1000, h: 973, caption: 'Danau Tambing, Des 2015' },
  { id: 'mubes-2', src: '/sejarah/mubes-2.webp', w: 1000, h: 748, caption: 'Presidium sidang Mubes' },
  { id: 'mubes-5', src: '/sejarah/mubes-5.webp', w: 1000, h: 941, caption: 'Serah terima jabatan' },
  { id: 'lk-2016-1', src: '/sejarah/lk-2016-1.webp', w: 1000, h: 649, caption: 'Malam LK 2016' },
]

export const SEJARAH_JUDUL = 'Sejarah Program Studi'
export const SEJARAH = [
  'Program Studi S1 Teknik Informatika Universitas Tadulako lahir pada 16 April 2012 melalui SK Pendirian No. 2428/UN28/LK/2012, dan diakui melalui Keputusan Menteri No. 092/P/2014 pada 5 Maret 2014. Sejak itu program studi ini menjadi pilihan banyak calon mahasiswa, dan tidak hanya mencetak sarjana, tetapi juga membentuk pemimpin masa depan di dunia informatika.',
  'Minat calon mahasiswa melalui jalur SNMPTN dan SBMPTN terus konsisten. Pengembangan ilmu dan keterampilan didukung 31 dosen, dan program studi meraih peringkat akreditasi "Baik Sekali" berdasarkan Keputusan LAM INFOKOM No. 133/SK/LAM-INFOKOM/Ak/S/XXII./2022. Di dalam perjalanan itulah HMTI UNTAD tumbuh sebagai rumah bersama mahasiswanya.',
]

export const MARS_JUDUL = 'Mars HMTI UNTAD'
export const MARS_PENCIPTA = 'Cipt. Rio A. Saerang & Muh. Gifari Sundu'
export const MARS_YOUTUBE = 'https://www.youtube.com/watch?v=ITpl2CQLkok'
export const MARS_BAIT = [
  ['Kami mahasiswa Teknik Informatika', 'Satu teguh dalam cita-cita bersama', 'Menjujung tinggi bhineka tunggal ika', 'Dibawah panji persatuan'],
  ['Himpunan mahasiswa Teknik Informatika', 'Terus berkarya membangun nusa dan bangsa', 'Demi mewujudkan Tri Dharma nan mulia', 'Universitas Tadulako'],
  ['Mahasiswa sebagai insan intelektual', 'Pelopor penggerak Teknologi Informasi', 'Dengan semangat jiwa dan raga mahasiswa', 'Untukmu Indonesia tercinta'],
]

/**
 * Waktu mulai tiap baris lirik (detik) untuk pemutar Mars (components/mars/MarsPlayer.tsx). `line` = indeks baris
 * dalam MARS_BAIT yang diratakan (0-11). PERKIRAAN dari analisis tempo rekaman (~128 BPM, satu baris = 2 birama
 * = 3,76 dtk): intro sampai 16,2 dtk, lirik dinyanyikan dua kali, lalu baris terakhir diulang sebagai penutup.
 * Untuk mencocokkan dengan telinga: buka /tentang?sinkron=1#mars, putar lagu, tekan T tepat saat tiap baris
 * dimulai, lalu salin hasilnya ke sini.
 */
const BAR2 = 3.76
const pass = (start: number) => Array.from({ length: 12 }, (_, i) => ({ t: +(start + i * BAR2).toFixed(2), line: i }))
export const MARS_CUES: { t: number; line: number }[] = [...pass(16.2), ...pass(61.3), { t: 106.4, line: 11 }]
export const MARS_SELESAI = 118.4
