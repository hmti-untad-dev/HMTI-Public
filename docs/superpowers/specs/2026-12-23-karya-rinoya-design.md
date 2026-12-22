# Rancangan: Halaman Karya RINOYA

Tanggal: 23 Desember 2026. Sumber data: LPJ Product Development Departemen RINOYA 2026 (21 Desember 2026).

## Tujuan

Menampilkan produk digital hasil Departemen RINOYA bersama mitra: apa produknya, statusnya, siapa mitranya,
tautannya, prestasinya, dan dokumentasinya. Pengurus berikutnya menambah atau memperbarui karya lewat admin tanpa
mengubah kode.

Keputusan yang sudah diambil:

- Halaman sendiri: daftar di `/riset/karya` dan detail di `/riset/karya/[slug]`.
- Nama tim pengembang **tidak** ditampilkan dan tidak disimpan. Halaman menulis "Dikembangkan oleh Departemen RINOYA
  bersama [mitra]".
- Foto kegiatan ikut ditampilkan sebagai galeri di halaman detail.
- Tiga karya pilihan tampil di beranda.

## Data: collection `works` ("Karya")

Grup admin **Konten**, memakai draft/terbit seperti Hasil Riset.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `name` | text, wajib | Nama karya; judul di admin |
| `slug` | text, wajib, unik | Dirapikan dengan `tidySlug` |
| `summary` | textarea, wajib, maks. 200 | 1–2 kalimat; tampil di kartu |
| `description` | textarea | Paragraf dipisah baris kosong; tampil di detail |
| `status` | select, wajib | `dikembangkan` Dalam pengembangan · `prototipe` Prototipe · `uji-coba` Uji coba · `dijadwalkan` Dijadwalkan rilis · `aktif` Aktif · `nonaktif` Tidak aktif lagi |
| `statusNote` | text | Mis. "Uji coba gratis sampai 9 Januari 2027" |
| `releasedAt` | date (hari) | Opsional |
| `partner` | text | Mitra/pengelola, mis. "HMTS-FT UNTAD (Powered by RINOYA)" |
| `url` | text | Opsional; harus diawali `https://` |
| `achievements` | array `{ text }` | Satu prestasi per baris |
| `cover` | upload media, wajib | Tangkapan layar produk |
| `gallery` | array `{ image (wajib), caption }` | Foto kegiatan dan tampilan tambahan |
| `featured` | checkbox | Tampil di beranda |
| `order` | number, default 0 | Urutan kecil lebih dulu |

Akses: baca publik hanya yang terbit (staf melihat draft); buat, ubah, hapus untuk `humas` dan `sekretaris`.
Tidak ada kolom tim, NIM, email, atau nomor HP. Deskripsi admin `description` mengingatkan hal ini.

Collection dibungkus `withRevalidate` seperti collection lain, sehingga simpan di admin langsung menyegarkan situs.

## Tampilan

### `/riset/karya`

- `PageHeader`: judul "Karya", pengantar satu kalimat ("Produk digital yang dikembangkan Departemen RINOYA bersama
  mitra.").
- Kartu karya urut `order`, lalu `name`. Kartu: sampul 16:10 bersudut kotak, nama, status (kata, bukan warna saja),
  `statusNote` bila ada, mitra. Seluruh kartu adalah tautan ke detail.
- Kosong: pesan `Empty` "Belum ada karya yang diterbitkan."

### `/riset/karya/[slug]`

- Judul, ringkasan, baris status (+ keterangan, + tanggal rilis bila ada), baris "Dikembangkan oleh Departemen RINOYA
  bersama {partner}" (tanpa "bersama" bila `partner` kosong).
- Tombol "Buka situs ↗" (tautan luar, `rel="noopener noreferrer"`) bila `url` ada.
- Sampul besar, deskripsi, daftar prestasi (bila ada), galeri dengan pola grid yang sama dengan galeri program;
  tiap foto adalah tautan ke gambar ukuran penuh.
- Bagian "Karya lain": maksimal 3 kartu lain.
- Slug tak dikenal atau belum terbit → 404. Metadata: judul dan ringkasan; gambar OG dari sampul.

### Navigasi dan tautan

- Menu "Riset" mendapat dropdown: Arsip riset (`/riset`), Karya (`/riset/karya`), Minat mahasiswa
  (`/riset#minat-mahasiswa`).
- `PageHeader` di `/riset` mendapat tautan "Lihat karya RINOYA →" di samping tautan sensus.
- Beranda: bagian "Karya" setelah bagian Kegiatan, 3 karya `featured` (urut `order`), aksi "Lihat semua" ke
  `/riset/karya`. Bagian tidak tampil bila tidak ada karya pilihan.

### Bentrok slug

`/riset/karya` adalah rute statis, jadi riset ber-slug `karya` tidak akan bisa dibuka. Collection `researches`
menolak slug `karya` dengan pesan "Slug ini dipakai halaman Karya."

## Isi awal (dari LPJ, status per 21 Desember 2026)

| Karya | Status | Keterangan status | Mitra | Tautan | Prestasi |
|---|---|---|---|---|---|
| Website HMTI UNTAD | Aktif | Diluncurkan 22 Desember 2026 | Internal HMTI (RINOYA & Kesekretariatan) | — (domain belum terpasang) | — |
| Website HMTS-FT UNTAD | Dijadwalkan rilis | Rilis 26 Desember 2026 | HMTS-FT UNTAD | https://hmts-ft-untad.id | — |
| Kabelota | Uji coba | Uji coba gratis sampai 9 Januari 2027 | HMTS-FT UNTAD (Powered by RINOYA) | https://kabelota-bridge.com | — (850+ pengujian otomatis dan dua tahap uji keamanan masuk deskripsi) |
| ROA (Radar Objek Antarwarga) | Dalam pengembangan | Sejak Maret 2026 | Tim independen RINOYA | — | Lolos SEED Wave 2; Top 480 Nasional PIDI Digdaya x Hackathon Bank Indonesia 2026 |
| Kandang Ayam Pintar (BanuaManu) | Prototipe | Program awal sampai 27 Desember 2026 | Saudagro & Sekolah Tani Muda | https://banuamanu.id | Peserta program SEED Wave 2 |
| SiBersih | Aktif | — | Dosen & Fakultas Teknik UNTAD | https://sibersih-theta.vercel.app | Tercatat HKI, Nomor Pencatatan 001526177 (Program Komputer) |

Gambar diambil dari PDF dengan `pdfimages`:

- Sampul: tangkapan layar masing-masing produk (Lampiran II).
- Galeri: Website HMTI ← rapat awal (2 foto); HMTS dan Kabelota ← rapat bersama mitra (2 foto, dibagi);
  ROA ← Makassar (2 foto) + rancangan aplikasi; Kandang Ayam ← foto kandang + 6 foto sosialisasi dan pemasangan.
- Tidak diambil: poster/slide Inbis Palu (SEED), Surat Pencatatan Ciptaan, lembar pengesahan, Lampiran I (tim).
- `featured`: Kabelota, Kandang Ayam Pintar, SiBersih.

Tidak dimasukkan ke web: NIM, nama tim, laporan keuangan (termasuk dana riset Rp8.000.000), evaluasi internal.

## Pengujian

- Unit (`node:test`): label status, urutan karya, pemilihan "karya lain" (tidak memuat karya yang sedang dibuka,
  maks. 3), validasi slug `karya` di riset, validasi tautan `https://`.
- Build di salinan dengan cadangan database, cek di port 3300: `/riset/karya`, semua halaman detail, beranda, `/riset`,
  menu dropdown, HP 375 px dan desktop, terang dan gelap, draft tidak tampil, slug salah → 404.
- Cek kebocoran: tidak ada nama tim, NIM, atau email pribadi di HTML.
- Halaman utama lain tetap 200. Lalu terapkan ke database asli dengan cadangan lebih dulu.

## Di luar cakupan

- Kolom tim pengembang, halaman per anggota, dan filter per tahun/status (enam karya belum butuh filter).
- Domain Website HMTI diisi setelah domain dipasang di Hostinger.
