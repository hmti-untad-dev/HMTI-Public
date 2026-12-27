import type { PixelIconName } from './pixel-icons'

/** Siapa yang bertindak pada satu langkah: pemohon (lajur atas) atau pengurus (lajur bawah). */
export type FlowStep = { who: 'kamu' | 'hmti'; icon: PixelIconName; title: string; text: string }
export type Flow = {
  steps: FlowStep[]
  /** Panah putus-putus mundur dari satu langkah ke langkah tepat sebelumnya (indeks mulai 0). */
  loop?: { from: number; label: string }
}
export type ServiceInfo = { price?: { from: number; note: string }; does: string[]; prepare: string[]; flow: Flow }

const NEGO = 'Harga akhir disepakati setelah kebutuhanmu dibicarakan. Masih bisa dinegosiasikan.'

/** Alur umum di /layanan. */
export const FLOW_UMUM: Flow = {
  steps: [
    { who: 'kamu', icon: 'envelope', title: 'Pilih layanan', text: 'Isi formulirnya: kebutuhan, waktu, dan kontakmu.' },
    { who: 'hmti', icon: 'help', title: 'Ditinjau pengurus', text: 'Pengurus terkait meninjau dan menghubungimu untuk detail.' },
    { who: 'kamu', icon: 'handshake', title: 'Sepakati', text: 'Ruang lingkup, jadwal, dan biaya bila ada disetujui bersama.' },
    { who: 'hmti', icon: 'computer', title: 'Dikerjakan', text: 'Berjalan sesuai kesepakatan, dengan satu kontak pengurus.' },
  ],
}

const pesanan = (icon: PixelIconName, kerja: string, serah: string): Flow => ({
  steps: [
    { who: 'kamu', icon: 'envelope', title: 'Ceritakan kebutuhan', text: 'Isi formulir: tujuan, contoh yang kamu suka, dan tenggat.' },
    { who: 'hmti', icon: 'help', title: 'Diskusi dan penawaran', text: 'Kami hubungi kamu dan beri perkiraan biaya serta waktu.' },
    { who: 'kamu', icon: 'handshake', title: 'Nego dan sepakat', text: 'Harga, cakupan, dan jumlah revisi disetujui bersama.' },
    { who: 'hmti', icon, title: 'Dikerjakan', text: kerja },
    { who: 'kamu', icon: 'bulb', title: 'Cek hasil', text: 'Periksa hasilnya dan beri masukan.' },
    { who: 'hmti', icon: 'box', title: 'Serah terima', text: serah },
  ],
  loop: { from: 4, label: 'Ada revisi' },
})

const kolaborasi = (tawar: string, jalan: FlowStep): Flow => ({
  steps: [
    { who: 'kamu', icon: 'envelope', title: 'Unggah surat resmi', text: 'Kamu langsung mendapat kode pelacakan.' },
    { who: 'hmti', icon: 'help', title: 'Ditinjau pengurus', text: 'Surat, jadwal, dan kesesuaian kegiatan diperiksa.' },
    { who: 'kamu', icon: 'handshake', title: 'Sepakati bentuknya', text: tawar },
    jalan,
  ],
})

/** Isi halaman /layanan/[slug]. Layanan baru dari admin tetap tampil tanpa bagian ini. */
export const LAYANAN: Record<string, ServiceInfo> = {
  'jasa-website': {
    price: { from: 800_000, note: NEGO },
    does: ['Website profil organisasi atau usaha', 'Landing page untuk acara, produk, atau pendaftaran', 'Sistem sederhana, misalnya pendataan atau pelaporan', 'Tampilan yang nyaman dibuka dari ponsel'],
    prepare: ['Tujuan website dan siapa pengunjungnya', 'Logo, foto, dan teks yang sudah ada', 'Satu atau dua website yang kamu suka', 'Tenggat dan kisaran anggaran'],
    flow: pesanan('code', 'Tim membangun website sesuai cakupan yang disepakati.', 'Akses diserahkan dan cara pakainya dijelaskan.'),
  },
  'jasa-design': {
    price: { from: 50_000, note: NEGO },
    does: ['Poster, pamflet, dan spanduk', 'Konten media sosial', 'Logo dan identitas visual', 'Rancangan antarmuka (UI) aplikasi atau website'],
    prepare: ['Teks dan informasi yang harus tampil', 'Ukuran dan tempat desain dipakai', 'Logo atau warna yang wajib digunakan', 'Contoh gaya yang kamu suka dan tenggatnya'],
    flow: pesanan('palette', 'Tim menyusun desain dari bahan dan arahanmu.', 'Berkas akhir dikirim dalam format yang disepakati.'),
  },
  konsultasi: {
    does: ['Memilih perangkat atau aplikasi yang sesuai', 'Merancang alur dan kebutuhan sistem', 'Langkah awal digitalisasi usaha atau organisasi'],
    prepare: ['Masalah yang ingin diselesaikan', 'Alat atau cara kerja yang dipakai sekarang', 'Waktu yang cocok untuk diskusi'],
    flow: {
      steps: [
        { who: 'kamu', icon: 'envelope', title: 'Ceritakan masalahnya', text: 'Tulis kondisi sekarang dan hasil yang kamu harapkan.' },
        { who: 'hmti', icon: 'help', title: 'Dihubungi pengurus', text: 'Kami tanyakan detail dan carikan orang yang sesuai.' },
        { who: 'kamu', icon: 'handshake', title: 'Sepakati jadwal', text: 'Waktu, cara bertemu, dan biaya bila ada disetujui bersama.' },
        { who: 'hmti', icon: 'bulb', title: 'Diskusi dan saran', text: 'Kamu mendapat pilihan langkah yang bisa dijalankan.' },
      ],
    },
  },
  'service-hardware': {
    does: ['Pemeriksaan laptop dan komputer bermasalah', 'Pembersihan dan perawatan', 'Instalasi sistem operasi dan aplikasi'],
    prepare: ['Merek dan tipe perangkat', 'Gejala dan sejak kapan muncul', 'Cadangan data penting sebelum perangkat diserahkan'],
    flow: {
      steps: [
        { who: 'kamu', icon: 'envelope', title: 'Ceritakan keluhan', text: 'Sebutkan tipe perangkat dan gejalanya.' },
        { who: 'hmti', icon: 'computer', title: 'Perangkat diperiksa', text: 'Kami cari penyebabnya dan perkirakan biayanya.' },
        { who: 'kamu', icon: 'handshake', title: 'Setujui biaya', text: 'Perbaikan baru dimulai setelah kamu setuju.' },
        { who: 'hmti', icon: 'wrench', title: 'Diperbaiki', text: 'Kami kabari bila ada temuan lain di tengah jalan.' },
        { who: 'kamu', icon: 'box', title: 'Coba dan ambil', text: 'Pastikan perangkat berfungsi sebelum dibawa pulang.' },
      ],
    },
  },
  'peminjaman-inventaris': {
    does: ['Peminjaman perlengkapan acara yang ditandai bisa dipinjam', 'Bebas biaya sewa untuk anggota yang terdaftar di ALGOMATIK', 'Terbuka untuk pihak luar dengan surat resmi'],
    prepare: ['Surat resmi dari organisasi atau instansimu', 'Daftar barang dan jumlahnya', 'Tanggal pinjam dan kembali', 'DP 50% untuk pihak luar'],
    flow: {
      steps: [
        { who: 'kamu', icon: 'envelope', title: 'Pilih barang', text: 'Tentukan tanggal dan unggah surat. Kamu mendapat kode pelacakan.' },
        { who: 'hmti', icon: 'help', title: 'Stok diperiksa', text: 'Pengurus mencocokkan surat, tanggal, dan ketersediaan.' },
        { who: 'kamu', icon: 'handshake', title: 'Tanda tangan', text: 'Pihak luar membayar DP 50% dan menandatangani perjanjian.' },
        { who: 'hmti', icon: 'box', title: 'Barang diserahkan', text: 'Kondisi barang dicek bersama saat diambil.' },
        { who: 'kamu', icon: 'heart', title: 'Kembalikan', text: 'Tepat waktu dan lengkap. Terlambat dikenai denda.' },
      ],
    },
  },
  penyuratan: {
    does: ['Surat undangan dan permohonan atas nama himpunan', 'Surat untuk kegiatan bersama', 'Balasan resmi untuk surat yang masuk'],
    prepare: ['Surat resmi dari organisasi atau instansimu', 'Keperluan surat dan pihak yang dituju', 'Tanggal surat dibutuhkan'],
    flow: {
      steps: [
        { who: 'kamu', icon: 'envelope', title: 'Unggah surat', text: 'Jelaskan surat yang kamu butuhkan.' },
        { who: 'kamu', icon: 'code', title: 'Simpan kode', text: 'Pakai kode itu untuk melihat status kapan saja.' },
        { who: 'hmti', icon: 'help', title: 'Ditinjau', text: 'Pengurus memeriksa isi dan keperluannya.' },
        { who: 'hmti', icon: 'computer', title: 'Surat disiapkan', text: 'Bila disetujui, surat dibuat dan ditandatangani.' },
        { who: 'kamu', icon: 'box', title: 'Unduh hasilnya', text: 'Berkasnya tersedia di halaman Lacak setelah selesai.' },
      ],
    },
  },
  'media-partner': {
    does: ['Publikasi kegiatan di media sosial HMTI UNTAD', 'Penyebaran info ke jaringan mahasiswa Informatika', 'Saling dukung publikasi antarorganisasi'],
    prepare: ['Surat resmi permohonan media partner', 'Nama, tanggal, dan sasaran kegiatan', 'Materi publikasi yang siap unggah', 'Bentuk publikasi yang diharapkan'],
    flow: kolaborasi('Jumlah unggahan, jadwal, dan timbal baliknya disetujui bersama.', { who: 'hmti', icon: 'announce', title: 'Dipublikasikan', text: 'Materi tayang sesuai jadwal yang disepakati.' }),
  },
  'kerja-sama': {
    does: ['Sponsor kegiatan berupa dana, barang, atau jasa', 'Acara, pelatihan, atau program bersama', 'Undangan pemateri dari pengurus atau anggota'],
    prepare: ['Surat resmi dari organisasi atau instansimu', 'Bentuk kerja sama yang ditawarkan', 'Perkiraan waktu dan tempat', 'Nama dan kontak narahubung'],
    flow: kolaborasi('Peran, dukungan, dan manfaat untuk kedua pihak dibicarakan.', { who: 'hmti', icon: 'trophy', title: 'Dijalankan', text: 'Kegiatan berjalan dengan satu kontak pengurus.' }),
  },
}

export const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`
