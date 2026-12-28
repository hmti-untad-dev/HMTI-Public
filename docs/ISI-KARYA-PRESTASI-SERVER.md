# Memasang Karya, Sensus, dan Prestasi di server

Paket: `cadangan/2026-12-28-isi-untuk-server/` (di luar repo). Isinya `pasang-isi.mjs` dan folder `media/`, yang harus tetap bersebelahan.
Isi paket: 6 karya, 1 sensus, 16 prestasi, 35 gambar. Skrip hanya menambah; data yang sudah ada di server tidak disentuh.

1. Unggah folder paket ke luar `public_html` dan luar folder aplikasi, misalnya `~/isi-hmti/`.
2. Cari Node 22 di server seperti langkah 2 di `PERBARUI-DATABASE-SERVER.md`.
3. Periksa dulu, tidak mengubah apa pun: `node ~/isi-hmti/pasang-isi.mjs /alamat/lengkap/hmti-data/hmti.db`
4. Jalankan: perintah yang sama ditambah `--jalankan`. Cadangan `hmti-sebelum-isi-….db` dibuat di folder data.
5. Buka `/galeri/prestasi` dan `/riset/karya`. Tidak perlu push atau restart. Tampilan foto prestasi yang tidak dipotong baru ikut setelah kode di-push.
6. Hapus `~/isi-hmti/`.

Bila gagal di tengah, semua perubahan dibatalkan sendiri. Menjalankan ulang tidak menggandakan data, kecuali judul,
tahun, atau peringkat prestasi sudah diubah di admin: prestasi itu akan dianggap baru.
