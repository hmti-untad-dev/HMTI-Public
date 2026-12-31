/**
 * Panduan admin: satu kalimat fungsi tiap koleksi (tampil di bawah judul daftar) dan isi tombol "?" untuk fitur
 * yang alurnya tidak langsung terlihat. Dipasang ke koleksi lewat payload.config.ts (withHelp), jadi menambah
 * panduan cukup di berkas ini.
 */
export type AdminHelp = {
  /** Satu kalimat: untuk apa koleksi ini. */
  summary: string
  /** Di halaman situs mana isinya tampil. */
  shownAt?: { label: string; href: string }[]
  /** Urutan kerja, bila ada alur. */
  steps?: string[]
  /** Hal yang mudah terlewat. */
  notes?: string[]
}

export const ADMIN_HELP: Record<string, AdminHelp> = {
  // ---------- Kepengurusan ----------
  periods: {
    summary: 'Satu baris per tahun kepengurusan (kabinet). Periode Aktif menentukan pengurus, visi-misi, dan data yang tampil di situs.',
    shownAt: [
      { label: 'Kepengurusan', href: '/kepengurusan' },
      { label: 'Tentang: Visi dan Misi', href: '/tentang#visi-misi' },
    ],
    steps: [
      'Akhir masa jabatan: tekan "Mulai Periode Baru" di atas daftar ini.',
      'Pilih periode asal, isi tahun dan nama kabinet baru. Centang "Salin keanggotaan" bila sebagian besar pengurus berlanjut.',
      'Periode baru dibuat sebagai Draft (kecuali "Langsung aktifkan" dicentang). Lengkapi visi, misi, dan susunan pengurusnya di Keanggotaan.',
      'Setelah siap, aktifkan periode baru. Periode lama menjadi Arsip dan tetap bisa dibuka lewat pemilih tahun di situs.',
    ],
    notes: ['Hanya satu periode yang boleh Aktif.'],
  },
  people: {
    summary: 'Data orang (pengurus, pembina, pengawas): nama, foto, angkatan, akun sosial. Jabatan per tahun diatur di Keanggotaan, bukan di sini.',
    shownAt: [{ label: 'Kepengurusan', href: '/kepengurusan' }],
    steps: [
      'Pilih periode di tab atas daftar untuk melihat orang yang menjabat di kabinet itu, atau "Semua".',
      'Unggah foto. Bila fotonya berisi lebih dari satu orang (mis. poster berdua), wajah di foto dideteksi otomatis dan diberi nomor dari kiri.',
      'Di Fokus foto, klik nomor wajah orang ini (atau klik langsung di foto), lalu atur perbesaran. Pratinjau menunjukkan potret yang akan tampil di situs.',
      'Simpan. Orang lain yang memakai foto yang sama mengatur fokusnya sendiri di datanya masing-masing.',
    ],
    notes: [
      'Foto bersama: pilih foto yang sama untuk 2-3 orang (dari Media, atau unggah ulang berkas yang sama), lalu tiap orang mengklik wajahnya sendiri. Di halaman Kepengurusan foto tampil utuh, nama tiap orang muncul di samping wajahnya, dan orang yang dipilih disorot.',
      'Wajah yang sudah ditandai orang lain diberi nama dan garis putus-putus, jadi mudah melihat wajah mana yang masih kosong.',
      'NIM dan kontak hanya terlihat oleh pengurus yang login, tidak pernah keluar ke situs publik.',
      'Satu orang cukup dibuat sekali walau menjabat beberapa periode. Jabatannya terlihat di bagian "Jabatan per periode".',
    ],
  },
  departments: {
    summary: 'Departemen himpunan beserta deskripsinya. Nama lama (sebelum diganti) dipakai otomatis saat menampilkan periode lama.',
    shownAt: [{ label: 'Kepengurusan per departemen', href: '/kepengurusan' }],
    notes: ['Isi "Nama sebelumnya" dan "Nama sebelumnya dipakai sampai tahun" bila departemen berganti nama, supaya arsip periode lama tetap memakai nama yang benar.'],
  },
  'member-records': {
    summary: 'Buku induk semua anggota dan alumni per angkatan. Hanya untuk pengurus, tidak tampil di situs.',
    steps: [
      'Pilih tab Belum alumni atau Alumni. Klik batang di grafik untuk melihat satu angkatan, atau saring menurut program studi dan status. Cari orang lewat nama atau stambuk.',
      'Setelah seseorang lulus, buka datanya, ubah Status ke Purna (alumni), lalu simpan. Ia langsung pindah ke tab Alumni.',
      'Bila seseorang pindah atau berhenti, ubah Status ke Keluar dan tulis alasannya di Keterangan. Datanya tidak perlu dihapus.',
    ],
    notes: [
      'Belum alumni berarti Muda, Biasa, Demisioner, dan Pasif.',
      'Tab Perlu dicek berisi data yang janggal, mis. satu stambuk tercatat dua kali. Barisnya hilang sendiri setelah dibetulkan.',
      'Angka keanggotaan di beranda dan halaman Tentang tidak ikut berubah otomatis.',
    ],
  },
  'lpj-references': {
    summary: 'Hasil, kendala, dan saran dari LPJ lama, supaya pengurus baru tidak mulai dari nol. Tidak tampil di situs.',
    steps: [
      'Pilih folder. LPJ Kepengurusan berisi laporan akhir tiap periode, LPJ Kegiatan berisi laporan panitia satu kegiatan.',
      'Di LPJ Kepengurusan, pilih tahunnya. Tekan nama kegiatan untuk membaca hasil, kendala, dan sarannya.',
      'Mau menyusun proker? Pilih program kerjanya di atas untuk melihat catatan semua tahun sekaligus, dari kedua folder.',
    ],
    notes: [
      'Hanya sekretaris yang bisa menambah dan mengubah. Isi lagi setiap akhir kepengurusan, satu catatan per kegiatan.',
      'Jangan menulis stambuk, nominal dana, atau surat peringatan di sini.',
    ],
  },
  memberships: {
    summary: 'Siapa menjabat apa di periode mana. Satu baris = satu orang di satu periode dengan satu jabatan.',
    shownAt: [{ label: 'Kepengurusan', href: '/kepengurusan' }],
    steps: [
      'Daftar langsung terbuka pada periode aktif. Pindah kabinet lewat tab periode di atas tabel, atau pilih "Semua".',
      'Pastikan orangnya sudah ada di Anggota.',
      'Buat baris baru: pilih orang, periode, jabatan, dan departemen (kosongkan departemen untuk BPH).',
      'Untuk penanggung jawab proker, pilih jabatan Anggota lalu isi PIC proker. Sebutannya di situs menjadi mis. "PIC I-Fest", dan ia tetap tampil di departemennya.',
      'Atur Urutan untuk menentukan posisi di halaman Kepengurusan (angka kecil tampil lebih dulu).',
    ],
    notes: [
      'Centang "Foto berupa poster" bila fotonya sudah memuat nama dan jabatan, supaya teks tidak ditumpuk dua kali.',
      'Foto khusus periode yang berisi beberapa orang punya Fokus foto sendiri; tanpa foto khusus, fokus dari data Anggota yang dipakai.',
      'Foto bersama (sorotan) berlaku bila 2 orang atau lebih di periode yang sama memakai foto yang sama dan wajahnya sudah ditandai.',
      'Tombol "Kelompokkan" di daftar bisa mengelompokkan baris per departemen atau jabatan.',
    ],
  },

  // ---------- Kegiatan ----------
  programs: {
    summary: 'Program kerja yang berulang tiap tahun (I-Fest, PenMas, Dies Natalis, ...). Detail per tahun diisi di Edisi Kegiatan.',
    shownAt: [
      { label: 'Kegiatan', href: '/kegiatan' },
      { label: 'Beranda: Program kerja', href: '/' },
    ],
    notes: ['Centang "Tampil di beranda" untuk maksimal empat program unggulan. Gambar sampul menjadi kartu di beranda.', 'Galeri program tampil di halaman program.'],
  },
  editions: {
    summary: 'Pelaksanaan sebuah program di tahun tertentu: tanggal, status, tema, angka, rangkaian acara, pemenang, dan liputan.',
    shownAt: [{ label: 'Halaman edisi, mis. I-Fest 2025', href: '/kegiatan/i-fest/2025' }],
    steps: [
      'Buat edisi untuk program dan periode yang sesuai, isi tanggal mulai dan status.',
      'Tanggal dan status menentukan warna di grafik aktivitas beranda (rencana, berjalan, selesai).',
      'Setelah acara: isi angka, rangkaian acara, pemenang, dan tautan liputan. Bagian yang kosong tidak ditampilkan.',
      'Kutipan tamu dan mitra pendukung dihubungkan dari Testimoni dan Mitra (pilih edisi ini di sana).',
    ],
  },
  'special-days': {
    summary: 'Tanggal penting yang diberi bendera kuning di grafik aktivitas beranda, mis. Dies Natalis atau hari H I-Fest.',
    shownAt: [{ label: 'Beranda: Denyut kegiatan', href: '/#denyut' }],
    notes: ['Centang "berulang" untuk peringatan tahunan: benderanya muncul di tanggal yang sama setiap tahun.'],
  },

  // ---------- Konten ----------
  articles: {
    summary: 'Berita, pengumuman, dan artikel. Bisa disimpan sebagai draf dulu sebelum terbit.',
    shownAt: [
      { label: 'Berita', href: '/berita' },
      { label: 'Beranda: Berita', href: '/' },
    ],
    steps: ['Tulis judul, ringkasan, sampul, dan isi.', 'Simpan sebagai draf untuk diperiksa pengurus lain.', 'Tekan Publish bila siap. Hanya berita terbit yang terlihat pengunjung.'],
    notes: ['Bila berita disadur dari situs lain, isi Sumber berita dan Tautan sumber: situs menampilkan "Disadur dari ...".', 'Centang Sorotan untuk berita utama.'],
  },
  albums: {
    summary: 'Album foto dokumentasi per kegiatan. Album yang punya sampul tampil lebih dulu di beranda.',
    shownAt: [
      { label: 'Galeri', href: '/galeri' },
      { label: 'Beranda: Galeri', href: '/' },
    ],
  },
  'best-photos': {
    summary: 'Foto pilihan "The Best of" per tahun yang tampil sebagai carousel polaroid.',
    shownAt: [{ label: 'Galeri', href: '/galeri' }],
  },
  achievements: {
    summary: 'Prestasi anggota dan himpunan. Centang "Tampil di beranda" untuk yang paling menonjol.',
    shownAt: [{ label: 'Beranda: Prestasi', href: '/' }],
  },
  testimonials: {
    summary: 'Kutipan dari alumni, mitra, atau pejabat. Bisa dihubungkan ke edisi kegiatan tempat kutipan itu diucapkan.',
    shownAt: [
      { label: 'Beranda: Kata mereka', href: '/' },
      { label: 'Halaman edisi kegiatan', href: '/kegiatan/i-fest/2025' },
    ],
    notes: ['Jenis "Kutipan tokoh" tampil di bagian Jejak Kepemimpinan, bukan di Testimoni.', 'Jenis "Pesan Ketua Umum" terbuka saat kartu Ketua Umum itu diketuk. Tulis namanya sama seperti di Kepengurusan. Foto di sini dipakai bila Ketua Umum itu belum punya foto.', 'Jenis "Pesan dosen pendiri" tampil di bagian Sejarah halaman Tentang. Kutipan yang diawali "(menyusul)" tampil sebagai pesan yang belum diisi.', 'Isi tautan sumber bila kutipan diambil dari berita.'],
  },
  researches: {
    summary: 'Arsip riset himpunan. Satu entri untuk satu riset; halamannya di situs dibuat otomatis.',
    shownAt: [{ label: 'Riset', href: '/riset' }],
    notes: [
      'Isi judul, slug, jenis, kategori, peneliti, ringkasan, dan tanggal, lalu salin isi dokumen ke kolom Isi.',
      'Salin hanya yang ada di dokumen. Bagian kosong tidak usah ditulis; catat di "Catatan internal".',
      'Jangan mencantumkan NIM, email, atau nomor HP peneliti.',
    ],
  },
  digests: {
    summary: 'Postingan Instagram Digital Digest dan info lomba yang tampil sebagai kartu di halaman Riset.',
    shownAt: [{ label: 'Riset: Digital Digest', href: '/riset#digital-digest' }],
  },
  faqs: { summary: 'Pertanyaan yang sering diajukan. Pilih topik, dan layanan bila pertanyaannya perlu ikut tampil di sana.', shownAt: [{ label: 'Layanan: FAQ', href: '/layanan#faq' }, { label: 'Beranda: FAQ (3 teratas)', href: '/#faq' }] },
  documents: {
    summary: 'Dokumen yang bisa dibaca pengunjung tanpa diunduh, mis. proposal sponsor. Jenis AD/ART dan GBHO tidak dipajang di situs.',
    shownAt: [{ label: 'Tentang: Dokumen', href: '/tentang#dokumen' }],
  },
  communities: {
    summary: 'Komunitas binaan HMTI UNTAD, mis. Programming Tadulako dan Animedia Tadulako. Komunitas tanpa penjelasan belum tampil di situs.',
    shownAt: [{ label: 'Tentang: Komunitas binaan', href: '/tentang#komunitas' }],
    notes: ['Jangan isi nomor HP pribadi; pakai link Instagram, Discord, atau email komunitas.'],
  },
  partners: {
    summary: 'Mitra, sponsor, dan media partner. Pilih edisi yang didukung agar logonya tampil di halaman edisi itu.',
    shownAt: [{ label: 'Halaman edisi kegiatan', href: '/kegiatan/i-fest/2025' }],
  },

  // ---------- Layanan ----------
  services: {
    summary: 'Daftar layanan himpunan. Layanan grup Organisasi memakai formulir unggah surat; grup Bisnis memakai formulir kontak.',
    shownAt: [{ label: 'Layanan', href: '/layanan' }],
    notes: ['Hilangkan centang "Aktif menerima permintaan" untuk menutup formulir sementara tanpa menghapus layanannya.'],
  },
  'service-requests': {
    summary: 'Permintaan yang masuk dari formulir layanan di situs, lengkap dengan surat, kode pelacakan, dan riwayat status.',
    shownAt: [{ label: 'Lacak permintaan', href: '/layanan/lacak' }],
    steps: [
      'Pemohon mengirim formulir dan surat. Permintaan masuk berstatus Baru dan pemohon menerima kode pelacakan.',
      'Buka permintaan, periksa surat di bagian "Surat dari pemohon", lalu ubah status ke Diproses.',
      'Putuskan: Disetujui atau Ditolak. Isi Catatan admin bila perlu (tidak terlihat oleh pemohon).',
      'Peminjaman inventaris yang Disetujui otomatis membuat catatan Peminjaman per barang, dan stok di katalog berkurang untuk tanggal itu.',
      'Bila ada surat balasan, unggah di "Berkas hasil" sebelum menyelesaikan permintaan.',
      'Setelah barang kembali atau layanan tuntas, ubah ke Selesai. Peminjamannya ikut ditandai Dikembalikan, dan Berkas hasil bisa diunduh pemohon di halaman Lacak.',
    ],
    notes: [
      'Setiap perubahan status tercatat di Riwayat status dan bisa dilihat pemohon di halaman Lacak dengan kode dan email.',
      'Ditolak membatalkan peminjaman yang sudah terlanjur dibuat.',
    ],
  },
  letters: {
    summary: 'Berkas surat (PDF, Word, atau foto) dari pemohon, termasuk surat balasan dari pengurus. Hanya bisa dibuka pengurus yang login; surat balasan juga bisa diunduh pemohonnya di halaman Lacak.',
    notes: ['Surat terhubung ke Permintaan Layanan; buka dari permintaannya agar konteksnya jelas.'],
  },
  'chat-messages': {
    summary: 'Pesan dari form Kontak, chat FAQ, dan layanan grup Bisnis. Ubah status ke "Sudah dibalas" setelah ditanggapi.',
    shownAt: [{ label: 'Kontak', href: '/kontak' }],
  },
  inventory: {
    summary: 'Seluruh barang himpunan. Barang Publik tampil di Daftar Inventaris; barang Internal hanya terlihat pengurus.',
    shownAt: [
      { label: 'Daftar inventaris', href: '/layanan/inventaris' },
      { label: 'Formulir peminjaman', href: '/layanan/peminjaman-inventaris' },
    ],
    steps: [
      'Tambah atau ubah barang: nama, kategori, jumlah, satuan, lokasi, dan ikon.',
      'Tampil di situs: Publik untuk barang yang boleh diketahui umum, Internal untuk cap, arsip, ATK, dapur, dan sejenisnya.',
      'Centang "Bisa dipinjam" agar barang muncul di katalog formulir peminjaman.',
      'Sisa stok di katalog = jumlah dikurangi Peminjaman yang tanggalnya bertumpang tindih.',
    ],
    notes: ['Tempat penyimpanan tidak pernah tampil di situs.', 'Barang Internal disaring di aturan akses, jadi API publik pun tidak mengembalikannya.'],
  },
  loans: {
    summary: 'Catatan barang yang sedang atau akan dipinjam. Dibuat otomatis saat Permintaan Layanan peminjaman disetujui.',
    steps: [
      'Dijadwalkan: dibuat saat permintaan disetujui; stok untuk tanggal itu sudah dipesan.',
      'Dipinjam: ubah saat barang diambil peminjam.',
      'Dikembalikan: barang sudah kembali; stok tersedia lagi.',
      'Dibatalkan: peminjaman batal; stok dilepas.',
    ],
    notes: ['Peminjaman bisa juga dibuat manual di sini untuk pinjaman yang tidak lewat formulir situs.'],
  },

  // ---------- Keuangan ----------
  'finance-transactions': {
    summary: 'Catatan uang masuk, keluar, dan pindah kas. Hanya Bendahara, Ketua Umum, BPO, dan superadmin yang bisa melihatnya, dan tidak tampil di situs.',
    steps: [
      'Pastikan kas (mis. Kas tunai) sudah ada di Daftar kas beserta saldo awalnya.',
      'Tekan Catat transaksi, pilih Masuk, Keluar, atau Pindah, isi jumlahnya, lalu foto notanya. Di HP, kamera langsung bisa dipakai.',
      'Setelah disimpan sebagai draf, cocokkan angkanya dengan nota di halaman yang sama, lalu tekan Catat ke buku kas.',
      'Unduh Excel per tahun kapan saja dari ringkasan di atas daftar, sebagai cadangan atau lampiran LPJ.',
    ],
    notes: [
      'Tab Draf berisi yang belum dicatat, dan Tanpa bukti berisi draf yang notanya belum ada. Keduanya menampilkan semua tahun.',
      'Draf belum dihitung; hanya yang sudah tercatat yang masuk saldo dan Excel.',
      'Transaksi tidak bisa dihapus. Draf bisa dibatalkan dengan alasan; yang sudah tercatat diperbaiki lewat tombol "Buat koreksi", lalu catat lagi transaksi yang benar.',
      'Ketua Umum dan BPO bisa melihat semua transaksi beserta nota dan riwayatnya, tetapi tidak bisa mengubahnya.',
      'Perbaiki data di sini, bukan di berkas Excel, supaya angkanya tidak berbeda.',
      'Kwitansi bermaterai yang asli tetap disimpan Bendahara.',
    ],
  },
  budgets: {
    summary: 'Pagu tiap kegiatan, disusun koordinator bersama Bendahara. Semua pengurus bisa melihatnya. Dana yang sudah diambil dan sisanya dihitung dari Buku kas.',
    steps: [
      'Tekan Tambah pos, lalu isi nama kegiatan, departemen, dan pagunya.',
      'Saat PJ mengambil uang, tekan Catat diambil pada kegiatannya. Isiannya sudah disiapkan; tinggal cocokkan jumlah, unggah kwitansi, lalu catat ke buku kas.',
      'Bila ada sisa dana, tekan Catat sisa. Buktinya lembar sisa dana yang sudah ditandatangani koordinator.',
    ],
    notes: ['Pengeluaran yang melewati pagu tetap bisa dicatat, tetapi diberi peringatan.', 'Draf belum mengurangi pagu.', 'Pos yang sudah dipakai di Buku kas tidak bisa dihapus.'],
  },
  'finance-reports': {
    summary: 'Laporan ringkas setiap 3 bulan. Setelah diterbitkan Bendahara, tampil di halaman Laporan keuangan di situs.',
    steps: [
      'Setelah triwulan selesai dan semua transaksinya dicatat, Bendahara menekan Buat Baru dan memilih bulannya.',
      'BPO mencocokkan angkanya dengan Buku kas dan bukti, lalu menekan Tandai sudah diperiksa.',
      'Bendahara menekan Terbitkan di situs.',
    ],
    notes: [
      'Yang terbit hanya jumlah. Nama orang, uraian transaksi, saldo tiap kas, dan foto bukti tidak ikut.',
      'Penerbitan tidak harus menunggu BPO, tetapi statusnya tertulis di situs.',
      'Orang yang ikut mencatat transaksi triwulan itu tidak bisa memeriksanya sendiri.',
      'Bila Buku kas berubah setelah laporan dibuat, muncul peringatan. Hitung ulang dulu sebelum menerbitkannya, lalu BPO memeriksa lagi.',
    ],
  },
  'cash-accounts': {
    summary: 'Tempat uang himpunan disimpan, mis. kas tunai atau rekening. Saldo awal terkunci setelah kas punya transaksi yang tercatat.',
    notes: ['Jangan tulis nomor rekening lengkap.', 'Kas yang tidak dipakai lagi cukup dihilangkan centang "Masih dipakai"; tidak bisa dihapus karena riwayatnya masih dibutuhkan.'],
  },
  'finance-files': {
    summary: 'Foto nota, kwitansi, dan arsip Excel lama. Berkas tidak bisa diganti atau dihapus supaya bukti tetap utuh.',
    notes: ['Salah unggah? Unggah berkas yang benar, lalu pilih berkas itu di transaksinya sebelum dicatat.'],
  },
  // ---------- Sistem ----------
  media: { summary: 'Semua foto dan berkas yang diunggah. Isi teks alternatif agar foto bisa "dibaca" pembaca layar.' },
  users: {
    summary: 'Akun pengurus yang bisa masuk ke admin ini. Role menentukan koleksi mana yang boleh diubah.',
    notes: [
      'superadmin: semua. humas: berita, galeri, kegiatan. sekretaris: kepengurusan dan penyuratan. inventaris: barang dan peminjaman. bisnis: layanan jasa. bendahara: mencatat kas. ketua: melihat keuangan. pengawas (BPO): melihat keuangan dan memeriksa laporan 3 bulanan.',
      'Semua akun bisa melihat anggaran dan ringkasan keuangan. Daftar transaksi dan bukti hanya untuk Bendahara, Ketua Umum, BPO, dan superadmin.',
      'Superadmin juga bisa mencatat dan mengubah keuangan, jadi beri peran ini hanya kepada yang memang perlu. Perubahan role tercatat di Log Aktivitas.',
      'Admin hanya dibuka lewat alamat /admin; tidak ada tombol masuk di situs.',
    ],
  },
  'admin-logs': {
    summary: 'Catatan otomatis siapa membuat, mengubah, menghapus, atau masuk ke admin, kapan, dan kolom apa yang berubah. Hanya superadmin yang bisa melihatnya.',
    notes: [
      'Log tidak bisa diubah atau dihapus, termasuk oleh superadmin, supaya bisa dipercaya.',
      'Isian dari pengunjung situs (formulir layanan, kontak) tidak tercatat di sini karena bukan aksi admin.',
      'Klik judul kolom Aksi atau Bagian, atau pakai Filter, untuk menyaring mis. hanya penghapusan.',
    ],
  },
  'site-settings': {
    summary: 'Pengaturan yang berlaku untuk seluruh situs: identitas, hero beranda, kontak, media sosial, dan kursor.',
    notes: ['Kursor: pilih salah satu dari tiga kursor bertema HMTI, atau Bawaan untuk kursor biasa. Perubahan berlaku untuk semua pengunjung.'],
  },
}
