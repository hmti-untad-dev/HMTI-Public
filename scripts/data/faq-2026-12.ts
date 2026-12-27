/** FAQ situs (disusun Desember 2026). `services`: slug layanan yang ikut menampilkan pertanyaan ini. */
export type FaqSeed = { question: string; answer: string; topic: 'jasa' | 'kerja-sama' | 'peminjaman' | 'himpunan'; services?: string[] }

const JASA = ['jasa-website', 'jasa-design']
const SURAT = ['penyuratan', 'media-partner', 'kerja-sama']

export const FAQ_BARU: FaqSeed[] = [
  { topic: 'jasa', services: JASA, question: 'Berapa biaya pembuatan website atau desain?', answer: 'Website mulai dari Rp800.000 dan desain mulai dari Rp50.000. Harga akhirnya tergantung jumlah halaman, fitur, dan tingkat kerumitan. Ceritakan dulu kebutuhanmu, lalu kita bicarakan dan negosiasikan bersama. Pengerjaan dimulai setelah kedua pihak sepakat.' },
  { topic: 'jasa', services: ['konsultasi', 'service-hardware'], question: 'Apakah usaha di luar kampus boleh memakai jasa HMTI?', answer: 'Bisa sekali. Usaha, instansi, organisasi, dan perorangan dari luar kampus boleh memesan. Isi formulir di halaman layanannya, atau kirim surat resmi ke hmti.untad@gmail.com bila permintaannya mewakili lembaga.' },
  { topic: 'jasa', services: ['jasa-website'], question: 'Apa yang perlu disiapkan sebelum memesan website?', answer: 'Siapkan tujuan website dan sasaran pengunjungnya, logo, foto, teks yang sudah ada, serta satu atau dua contoh website yang kamu suka. Sebutkan juga tenggat dan kisaran anggaran. Belum lengkap tidak apa-apa, sisanya bisa dibahas saat diskusi.' },
  { topic: 'jasa', services: ['jasa-website'], question: 'Apakah domain dan hosting sudah termasuk?', answer: 'Harga awal dihitung untuk pembuatan websitenya. Domain dan hosting bisa kami bantu siapkan, dengan biaya yang dirinci terpisah di penawaran. Kalau kamu sudah punya, kami bisa memakai yang ada.' },
  { topic: 'jasa', services: JASA, question: 'Berapa kali boleh revisi?', answer: 'Jumlah revisi disepakati di awal supaya jelas untuk kedua pihak. Bila ada kesalahan dari sisi kami, tentu kami perbaiki. Perubahan besar di luar kesepakatan awal dibicarakan lagi, termasuk waktu dan biayanya.' },
  { topic: 'jasa', services: ['jasa-website'], question: 'Apakah ada bantuan setelah website selesai?', answer: 'Ada. Saat serah terima, kami jelaskan cara memakai dan mengelola websitenya. Lama dan cakupan bantuan sesudahnya, misalnya perbaikan atau tambahan fitur, mengikuti kesepakatan di awal.' },
  { topic: 'jasa', services: [...JASA, 'konsultasi', 'service-hardware'], question: 'Bagaimana cara pembayarannya?', answer: 'Cara dan tahap pembayaran, termasuk uang muka bila ada, dibicarakan sebelum pengerjaan dimulai. Pastikan pembayaran hanya lewat pengurus yang menangani permintaanmu, dan simpan bukti pembayarannya.' },

  { topic: 'kerja-sama', services: ['kerja-sama'], question: 'Apa saja bentuk sponsor kegiatan HMTI?', answer: 'Ada tiga bentuk: dana untuk kebutuhan kegiatan, barang (in-kind) seperti konsumsi, hadiah, atau perlengkapan, dan jasa seperti percetakan, publikasi, tempat, atau pemateri. Boleh memilih salah satu atau menggabungkannya.' },
  { topic: 'kerja-sama', services: ['kerja-sama'], question: 'Apa keuntungan menjadi sponsor atau mitra?', answer: 'Bentuknya disesuaikan dengan dukungan dan kegiatannya. Yang bisa dibicarakan antara lain logo di materi publikasi, penyebutan saat acara, ruang untuk promosi atau booth, dan pencantuman sebagai mitra di website ini. Semua manfaat ditulis dalam kesepakatan supaya jelas bagi kedua pihak.' },
  { topic: 'kerja-sama', services: ['media-partner'], question: 'Berapa lama sebelum acara harus mengajukan media partner?', answer: 'Kami sarankan paling lambat dua minggu sebelum publikasi pertama, supaya ada waktu untuk meninjau surat dan menyusun jadwal unggahan. Kalau waktunya lebih singkat, tetap ajukan. Kami kabari bila masih memungkinkan.' },
  { topic: 'kerja-sama', services: SURAT, question: 'Untuk apa surat resmi, dan apa saja isinya?', answer: 'Surat resmi menunjukkan bahwa permintaanmu benar mewakili organisasi atau instansi, dan menjadi dasar pengurus untuk menindaklanjuti serta mengarsipkannya. Isinya: kop dan nomor surat, perihal, nama kegiatan dan tujuannya, tanggal dan tempat, hal yang diminta, narahubung, serta tanda tangan dan cap. Tujukan kepada Ketua Umum HMTI UNTAD.' },
  { topic: 'kerja-sama', services: ['kerja-sama'], question: 'Bisakah mengundang HMTI sebagai pemateri?', answer: 'Bisa. Ajukan lewat layanan Kerja Sama dengan menyebutkan tema, sasaran peserta, waktu, dan tempat. Kami carikan pengurus atau anggota yang menguasai temanya dan menyesuaikan dengan jadwal kuliah mereka.' },

  { topic: 'peminjaman', services: ['peminjaman-inventaris'], question: 'Barang apa saja yang bisa dipinjam?', answer: 'Antara lain infokus dan layarnya, sound system, mic, toa, HT, lighting, tripod kamera, karpet, terpal, dan stand banner. Pilihan barang dan jumlah yang tersedia pada tanggalmu tampil di formulir Peminjaman Inventaris.' },
  { topic: 'peminjaman', services: ['peminjaman-inventaris'], question: 'Bagaimana kalau barang rusak atau terlambat dikembalikan?', answer: 'Segera kabari pengurus supaya bisa dicarikan jalan keluarnya. Keterlambatan dikenai denda. Kerusakan atau kehilangan diselesaikan sesuai lembar perjanjian yang ditandatangani di awal, jadi baca dulu isinya dan cek kondisi barang saat menerimanya.' },
  { topic: 'peminjaman', services: ['peminjaman-inventaris', ...SURAT], question: 'Bagaimana cara melacak pengajuan?', answer: 'Untuk peminjaman, penyuratan, media partner, dan kerja sama, kamu mendapat kode pelacakan setelah mengirim surat. Buka halaman Lacak permintaan, lalu masukkan kode dan email yang kamu pakai. Untuk jasa, kabarnya dikirim lewat email atau WhatsApp.' },
  { topic: 'peminjaman', services: ['penyuratan', 'konsultasi', 'service-hardware'], question: 'Berapa lama pengajuan dibalas?', answer: 'Kami usahakan secepatnya. Pengurus juga mahasiswa, jadi waktunya bisa bergeser saat ujian atau kegiatan besar. Ajukan jauh hari, dan tulis tenggatnya bila mendesak supaya kami bisa memprioritaskan.' },

  { topic: 'himpunan', question: 'Apa itu ALGOMATIK, dan apakah wajib diikuti?', answer: 'ALGOMATIK adalah proses kaderisasi HMTI UNTAD, dari anggota pasif menjadi anggota muda. Untuk tercatat sebagai anggota pasif, cukup mengikuti Pengenalan HMTI UNTAD. ALGOMATIK perlu dilalui bila kamu ingin menjadi anggota muda dan melanjutkan ke jenjang berikutnya.' },
  { topic: 'himpunan', question: 'Apa beda Teknik Informatika dan Teknologi Informasi di UNTAD?', answer: 'Teknologi Informasi adalah nama jurusan di Fakultas Teknik Universitas Tadulako. Di dalamnya ada program studi S1 Teknik Informatika dan S1 Sistem Informasi. HMTI UNTAD adalah himpunan mahasiswa S1 Teknik Informatika. Mahasiswa S1 Sistem Informasi punya himpunan sendiri, yang dibentuk pada 2026.' },
]

/** Topik untuk empat FAQ lama. */
export const FAQ_LAMA: Record<string, Pick<FaqSeed, 'topic' | 'services'>> = {
  'Siapa yang bisa menjadi anggota HMTI UNTAD?': { topic: 'himpunan' },
  'Bagaimana cara meminjam atau menyewa inventaris?': { topic: 'peminjaman', services: ['peminjaman-inventaris'] },
  'Bagaimana cara mengajukan kerja sama atau media partner?': { topic: 'kerja-sama' },
  'Di mana sekretariat HMTI UNTAD?': { topic: 'himpunan' },
}
