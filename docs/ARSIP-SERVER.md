# Memasang arsip HMTI di server (v1.0.0)

Menggantikan panduan kepengurusan 2014 dan 2017. Paket lama itu tidak perlu dijalankan lagi, dan tidak masalah bila sudah.

Paketnya ada di `cadangan/2026-12-31-arsip-untuk-server/` (di luar repo): `pasang-arsip.mjs` dan `media/`. Isinya kepengurusan
2014 dan 2017–2022, 21 album, 56 kegiatan, dan Referensi LPJ. Skrip hanya menambah. Data dicocokkan lewat slug, tahun, dan judul.

**Pasang dulu, baru push.** Kode baru butuh tabel `lpj_references`.

Semua perintah dijalankan di Terminal laptop, dari folder proyek. Dua baris pertama menanyakan nama pengguna dan IP dari hPanel → Advanced → SSH
Access. Jangan tutup jendela Terminal itu sampai selesai, karena perintah berikutnya memakai jawabanmu.

## 1. Isi alamat server

```bash
printf "Nama pengguna SSH (u...): "; read SSH_USER
```

```bash
printf "IP server: "; read SSH_IP
```

## 2. Unggah paket (26 MB)

```bash
scp -r -P 65002 ../cadangan/2026-12-31-arsip-untuk-server "$SSH_USER@$SSH_IP:arsip-hmti"
```

## 3. Periksa, belum mengubah apa pun

```bash
ssh -p 65002 "$SSH_USER@$SSH_IP" 'for n in /opt/alt/alt-nodejs2[2-9]/root/usr/bin/node; do [ -x "$n" ] && N=$n; done; $N ~/arsip-hmti/pasang-arsip.mjs ~/hmti-data/hmti.db'
```

Lanjut hanya bila tertulis `Database  : utuh`, `56 kegiatan, 4 program baru`, dan `77 referensi, tabelnya dibuat`. Kalau tertulis
`BERHENTI`, jangan lanjut dan jangan push. Peringatan `ExperimentalWarning: SQLite` boleh diabaikan.

## 4. Pasang

```bash
ssh -p 65002 "$SSH_USER@$SSH_IP" 'for n in /opt/alt/alt-nodejs2[2-9]/root/usr/bin/node; do [ -x "$n" ] && N=$n; done; $N ~/arsip-hmti/pasang-arsip.mjs ~/hmti-data/hmti.db --jalankan'
```

Hasil yang benar diakhiri `Selesai   : arsip sudah masuk.` Cadangan `hmti-sebelum-arsip-….db` dibuat di `~/hmti-data`. Bila gagal di
tengah, semua perubahan dibatalkan sendiri. Menjalankannya dua kali tidak menggandakan data.

## 5. Push

```bash
git push origin main --follow-tags
```

Tunggu deploy selesai di tab **Actions** GitHub, lalu buka `/kepengurusan?periode=2020`, `/kegiatan/algomatik`, `/galeri`, dan menu
**Referensi LPJ** di admin.

## 6. Bersihkan

```bash
ssh -p 65002 "$SSH_USER@$SSH_IP" 'rm -r ~/arsip-hmti'
```

## Membangun ulang paket

```bash
node scripts/server-db/bangun-arsip.mjs ../otak-kedua/data/referensi-lpj.json ../cadangan/2026-12-31-arsip-untuk-server
```
