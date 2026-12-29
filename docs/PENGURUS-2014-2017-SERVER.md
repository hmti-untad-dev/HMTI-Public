# Memasang kepengurusan 2014 dan 2017 di server

Paket: `cadangan/2026-12-30-pengurus-untuk-server/pasang-pengurus.mjs` (di luar repo), satu berkas, datanya sudah di dalam.
Skrip hanya menambah: 2 periode, 7 divisi lama, dan orang yang belum ada. Periode yang tahunnya sudah ada dilewati.

**Push kode dulu** dan tunggu deploy selesai, karena jabatan Wakil Sekretaris Umum (2014) baru dikenal di kode baru.

1. Unggah berkas itu ke folder rumah server, di luar `public_html`.
2. Cari Node 22 di server seperti langkah 2 di `PERBARUI-DATABASE-SERVER.md`.
3. Periksa dulu, tidak mengubah apa pun: `ALAMAT-NODE ~/pasang-pengurus.mjs /alamat/lengkap/hmti-data/hmti.db`.
   Harus tertulis `periode 2014 (48 pengurus), periode 2017 (92 pengurus)`. Di laptop: 64 orang baru, 76 sudah ada.
4. Jalankan: perintah yang sama ditambah `--jalankan`. Cadangan `hmti-sebelum-pengurus-….db` dibuat di folder data.
5. Buka `/kepengurusan?periode=2014` dan `?periode=2017`. Tidak perlu restart.
6. Hapus `~/pasang-pengurus.mjs`.

Bila gagal di tengah, semua perubahan dibatalkan sendiri. Menjalankan ulang tidak menggandakan data.
