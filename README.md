# HMTI Public

Situs publik Himpunan Mahasiswa Teknik Informatika Universitas Tadulako (HMTI UNTAD), lengkap dengan panel admin
agar pengurus bisa mengelola isinya sendiri tanpa menyentuh kode.

**Status:** fitur utama sudah berjalan di lokal, belum di-deploy. Yang masih kurang ada di bagian
[Sebelum online](#sebelum-online).

**Dibangun dengan:** Next.js 16, React 19, Payload CMS 3, Tailwind CSS 4, dan TypeScript. Database memakai SQLite untuk
pengembangan; adapter Postgres sudah disiapkan untuk production.

## Isi situs

| Halaman | Isi |
|---|---|
| `/tentang` | Visi misi, makna lambang, keanggotaan, struktur organisasi, komunitas binaan, sejarah, mars, dokumen |
| `/kepengurusan` | Pengurus periode aktif dan arsip periode lama, dengan halaman untuk tiap departemen |
| `/kegiatan` | Program kerja dan edisinya per tahun |
| `/galeri` | Album foto, dokumentasi kegiatan, mitra dan sponsor |
| `/berita`, `/riset` | Berita himpunan dan hasil riset |
| `/layanan` | Formulir penyuratan dan peminjaman inventaris, daftar inventaris |
| `/layanan/lacak` | Cek status permintaan dengan kode lacak dan email, unduh surat balasan bila sudah selesai |
| `/kontak`, `/aspirasi` | Kirim pesan dan aspirasi |
| `/admin` | Panel pengurus, berbahasa Indonesia, dengan panduan di tiap menu |

## Menjalankan di komputer sendiri

Butuh Node.js 22 atau lebih baru.

```bash
cp .env.example .env
npm install
npm run seed
npm run dev
```

Sebelum `npm run seed`, isi `PAYLOAD_SECRET`, `SEED_ADMIN_EMAIL`, dan `SEED_ADMIN_PASSWORD` di `.env`. Seed memakai dua
nilai terakhir untuk membuat akun admin pertama.

Situs terbuka di http://localhost:3000 dan panel admin di http://localhost:3000/admin.

Hasil seed berbeda dari situs asli. Foto, database, dan sebagian data pengurus sengaja tidak disimpan di repo,
dan sebagian isi seed (berita, testimoni, prestasi) hanya contoh.

### Variabel `.env`

| Nama | Kegunaan |
|---|---|
| `PAYLOAD_SECRET` | Wajib. String acak panjang, berbeda untuk setiap lingkungan |
| `DATA_DIR` | Folder database, media, surat, dan bukti kas. Kosong di laptop, wajib diisi di hosting |
| `DATABASE_URI` | Kosong untuk SQLite di folder data, atau `postgres://...` |
| `NEXT_PUBLIC_SITE_URL` | Alamat situs, dipakai untuk metadata dan gambar pratinjau tautan |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Akun admin pertama, hanya dipakai saat seed |
| `SMTP_*` | Email keluar. Bila kosong, pesan tetap tersimpan di admin tetapi email tidak terkirim |

### Perintah lain

| Perintah | Kegunaan |
|---|---|
| `npm run typecheck` | Memeriksa tipe TypeScript |
| `npm run build` lalu `npm start` | Menjalankan versi production di lokal |
| `npm run generate:types` | Wajib setelah mengubah collection |
| `npm run generate:importmap` | Wajib setelah menambah komponen admin |

Setelah mengubah collection, jalankan `npm run dev` sekali sebelum `npm start`. Struktur tabel hanya diperbarui otomatis
di mode pengembangan.

## Peran admin

Satu akun boleh punya beberapa peran. Aturan lengkapnya ada di `src/access.ts` dan di tiap berkas `src/collections/`.

| Peran | Yang dikelola |
|---|---|
| `superadmin` | Semuanya, termasuk akun admin dan log aktivitas, dan keuangan |
| `humas` | Berita, album, prestasi, testimoni, mitra, kegiatan, pesan masuk |
| `sekretaris` | Kepengurusan, dokumen, surat masuk, permintaan layanan, kegiatan, pesan masuk |
| `inventaris` | Inventaris, peminjaman, permintaan layanan |
| `bisnis` | Layanan, permintaan layanan, mitra |
| `bendahara` | Kas, anggaran, transaksi, dan bukti transaksi |
| `ketua` | Melihat keuangan saja |
| `pengawas` | Melihat keuangan dan memeriksa laporan 3 bulanan |

Semua akun bisa melihat anggaran dan ringkasan keuangan, tanpa daftar transaksi dan bukti. Laporan 3 bulanan yang sudah
diterbitkan tampil di `/tentang/keuangan`; halaman dan menunya baru ada setelah laporan pertama terbit.

## Periode kepengurusan

`Period` → `Membership` (orang × periode × departemen × jabatan).

Data periode lama tidak dihapus. Statusnya menjadi arsip dan tetap bisa dibuka lewat pemilih periode di `/kepengurusan`.
Saat periode baru diaktifkan, periode sebelumnya diarsipkan otomatis (`src/collections/Periods.ts`). Panel admin punya
tombol untuk membuat periode baru dari periode lama (`src/lib/rollover.ts`).

## Peta kode

| Lokasi | Isi |
|---|---|
| `src/app/(site)/` | Halaman publik |
| `src/app/(payload)/` | Panel admin dan API Payload |
| `src/app/actions/` | Pemrosesan formulir kontak, chat, dan layanan |
| `src/collections/`, `src/globals/` | Model data CMS |
| `src/components/` | Komponen, dikelompokkan per bagian situs |
| `src/content/` | Teks yang jarang berubah dan panduan admin |
| `src/lib/data.ts` | Pengambilan data dari CMS untuk halaman |
| `src/lib/nav.ts` | Menu utama |
| `src/styles/tokens.css` | Warna, font, radius, dan jarak |
| `scripts/` | Seed dan impor data |

Skrip impor dijalankan dengan `npx payload run scripts/<nama>.ts`. Matikan server dulu. Sebagian skrip membutuhkan foto
di `seed-assets/`, yang tidak ada di repo.

## Data yang tidak masuk repo

`.env`, database (`*.db`), `media/`, `seed-assets/`, `surat/`, `keuangan/`, dan `logs/` ada di `.gitignore` karena berisi rahasia,
foto, atau data pribadi. Cadangkan semuanya secara terpisah, karena tidak bisa dipulihkan dari GitHub.

Jangan menaruh NIM, nomor telepon, surat, atau kata sandi di kode, issue, maupun pesan commit.

## Membagikan pratinjau

`SHARE_PREVIEW=1 npm start` dipakai saat situs lokal dibagikan lewat Cloudflare Tunnel. Dengan mode ini, panel admin dan
API tidak bisa dibuka dari luar, dan kunjungan dicatat di `logs/kunjungan.log`. Catatan itu memuat alamat IP, jadi
jangan dibagikan.

## Sebelum online

Langkah pemasangan ada di [docs/PASANG-HOSTINGER.md](docs/PASANG-HOSTINGER.md).

- [ ] Pasang di Hostinger dan pastikan data bertahan setelah deploy ulang.
- [ ] Buat migrasi database sebelum mengubah collection berikutnya. Tabel hanya dibuat otomatis di mode pengembangan.
- [ ] Jadwalkan cadangan folder data.
- [ ] Isi SMTP agar email terkirim.
- [ ] Ganti konten contoh yang tersisa.
- [ ] Tambahkan `sitemap.xml` dan `robots.txt`.
- [ ] Tambahkan pengujian otomatis.

## Kredit

Dibuat oleh Nakita Semesta & kepengurusan HMTI UNTAD Kabinet All Blue periode 2026. Powered by RINOYA UNTAD.

Ikon piksel oleh [Streamline](https://www.streamlinehq.com/icons/pixel), lisensi
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
