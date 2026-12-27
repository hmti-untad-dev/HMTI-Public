# Memperbarui database server (FAQ dan PIC proker, Desember 2026)

Kerjakan **sebelum** push. Setiap push ke `main` langsung deploy, dan kode baru butuh kolom `faqs.topic` serta tabel
`faqs_rels` dan `memberships_rels`. Situs tetap menyala selama proses ini. Pilih waktu saat tidak ada yang sedang mengisi admin.

Ganti `u123456789` dan `IP-SERVER` dengan milikmu (hPanel → Advanced → SSH Access). Semua perintah dijalankan di
Terminal laptop, dari folder proyek. Jangan mengunggah `hmti.db` dari laptop.

## 1. Bangun dan unggah skrip

```bash
node scripts/server-db/bangun.mjs ../cadangan/2026-12-28-untuk-server/perbarui-db.mjs
```

```bash
scp -P 65002 ../cadangan/2026-12-28-untuk-server/perbarui-db.mjs u123456789@IP-SERVER:perbarui-db.mjs
```

## 2. Cari Node di server

```bash
ssh -p 65002 u123456789@IP-SERVER 'for n in /opt/alt/alt-nodejs2[2-9]/root/usr/bin/node $(command -v node); do [ -x "$n" ] && echo "$n $($n -v)"; done'
```

Pakai alamat yang versinya 22.13 ke atas, dan ganti `ALAMAT-NODE` di bawah dengan alamat itu.

## 3. Periksa dulu (tidak mengubah apa pun)

```bash
ssh -p 65002 u123456789@IP-SERVER 'ALAMAT-NODE ~/perbarui-db.mjs ~/hmti-data/hmti.db'
```

Lanjut hanya bila tertulis `Database : utuh` dan `Kurang :` diikuti hanya
`faqs.topic`, `faqs_rels`, atau `memberships_rels`. Kalau tertulis `BERHENTI`, jangan
lanjut dan jangan push. Peringatan `ExperimentalWarning: SQLite` boleh diabaikan.

## 4. Jalankan

```bash
ssh -p 65002 u123456789@IP-SERVER 'ALAMAT-NODE ~/perbarui-db.mjs ~/hmti-data/hmti.db --jalankan'
```

Skrip membuat cadangan `hmti-sebelum-update-….db` di `~/hmti-data`, lalu mengubah database. Hasil yang benar diakhiri
`Selesai : 22 FAQ, skema sudah sesuai.` Jumlahnya bisa berbeda bila FAQ pernah ditambah atau dihapus lewat admin.

Simpan cadangannya di laptop juga. Isinya data pribadi, jadi jangan dibagikan:

```bash
scp -P 65002 'u123456789@IP-SERVER:hmti-data/hmti-sebelum-update-*.db' ../cadangan/2026-12-28-untuk-server/
```

## 5. Push

```bash
git pull --rebase origin main
```

```bash
git push origin main
```

Tunggu deploy selesai di tab **Actions** GitHub, lalu buka `/`, `/layanan`, dan `/layanan/jasa-website`. Coba juga
menyimpan satu FAQ di admin.

## Kalau bermasalah

- **Deploy gagal:** situs lama biasanya tetap jalan, dan kode lama tetap cocok dengan database yang sudah diperbarui.
  Baca log build dulu, database tidak perlu dikembalikan.
- **Database harus dikembalikan:** ini menghapus semua yang masuk setelah langkah 4 (pesan, pengajuan, suntingan). Hentikan
  aplikasi di hPanel, salin cadangan menimpa `~/hmti-data/hmti.db`, lalu nyalakan lagi.
- **Setelah beres:** hapus `~/perbarui-db.mjs` di server.
