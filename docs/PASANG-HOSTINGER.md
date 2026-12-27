# Memasang di Hostinger (Web Hosting Premium)

Data (database, foto, surat, bukti kas) disimpan di `hmti-data`, di luar folder aplikasi, karena Hostinger menimpa folder
aplikasi setiap kali kode diperbarui. Ganti `u123456789`, `IP-SERVER`, dan `domain-kamu` dengan milikmu.

## 1. Siapkan kode

Commit lalu push ke GitHub. Data tidak ikut, dan memang tidak boleh ikut.

## 2. Unggah data lebih dulu

Build membaca database, jadi data harus ada sebelum kode dipasang.

1. Di hPanel, aktifkan **SSH Access**. Catat username, IP, dan port (biasanya 65002).
2. Matikan server di laptop, lalu dari folder proyek jalankan satu per satu:

```bash
ssh -p 65002 u123456789@IP-SERVER 'mkdir -p ~/hmti-data && chmod 700 ~/hmti-data && echo ~/hmti-data'
```

```bash
scp -P 65002 -r hmti.db media u123456789@IP-SERVER:hmti-data/
```

Perintah pertama mencetak alamat lengkap folder data. Simpan untuk `DATA_DIR`. Folder `surat` dan `keuangan` dibuat
otomatis. Jangan pernah menaruh `hmti-data` di dalam `public_html` atau `domains`.

## 3. Pasang aplikasi

Di hPanel: **Websites → Add website → Node.js (Web App)**, hubungkan repo GitHub, branch `main`.

| Pengaturan | Isi |
|---|---|
| Framework | Next.js |
| Node | 22 |
| Package manager | npm |
| Build script | `build` (memakai webpack: server build Hostinger memblokir koneksi loopback yang dibutuhkan loader CSS Turbopack) |
| Output directory | `.next` |

Environment variables. Hapus kunci lain yang terdeteksi otomatis, terutama `DATABASE_URI` dan `SEED_ADMIN_*`:

| Kunci | Isi |
|---|---|
| `DATA_DIR` | Alamat lengkap dari langkah 2, mis. `/home/u123456789/hmti-data` |
| `PAYLOAD_SECRET` | String acak baru, bukan yang dipakai di laptop. Buat dengan `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | `https://domain-kamu`, persis alamat yang dibuka pengunjung |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Opsional, untuk email keluar |

Bila `NEXT_PUBLIC_SITE_URL` tidak sama dengan alamat yang dibuka, simpan di panel admin akan ditolak. Kalau domain
berganti, ubah nilainya lalu deploy ulang.

## 4. Periksa

- [ ] Beranda, Kepengurusan, dan Galeri tampil beserta fotonya
- [ ] `/admin` bisa login dan menyimpan perubahan
- [ ] Unggah satu foto, **deploy ulang**, lalu pastikan fotonya masih ada
- [ ] `https://domain-kamu/hmti-data/hmti.db` tidak bisa dibuka
- [ ] Kirim satu pesan dari halaman Kontak dan cek di Pesan Masuk

Langkah deploy ulang adalah uji terpenting. Kerjakan sebelum data baru dimasukkan dan sebelum 30 hari jaminan habis.

## Setelah online

- **Data utama ada di hosting.** Jangan mengunggah ulang `hmti.db` dari laptop, karena akan menimpa data baru.
- **Cadangkan sendiri**, sebab backup Premium hanya mingguan. Jalankan saat tidak ada yang sedang mengisi admin, dan simpan
  hasilnya di tempat privat karena berisi surat dan data anggota:

```bash
scp -P 65002 -r u123456789@IP-SERVER:hmti-data ./cadangan-hmti-$(date +%F)
```

- **Perubahan collection butuh migrasi.** Tabel tidak diperbarui otomatis di production. Contohnya di
  [PERBARUI-DATABASE-SERVER.md](PERBARUI-DATABASE-SERVER.md). Mengubah teks, tampilan, atau isi
  lewat admin tidak terpengaruh.
- **Build kehabisan memori?** RAM Premium 2 GB, sedangkan build memakai 1,4-1,6 GB saat diukur di laptop.
