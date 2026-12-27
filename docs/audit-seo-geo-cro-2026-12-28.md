# Audit SEO, GEO, dan CRO: hmti-untad.com

28 Desember 2026. Diperiksa di build uji lokal: 71 halaman dari sitemap dan halaman departemen. Belum ada data Search Console atau analitik, jadi peringkat, jumlah klik, dan tingkat konversi tidak diketahui. Prioritas di bawah adalah penilaian dari isi situs.

Template aslinya kosong. Aku mengisinya sebagai berikut:

- Bidang: himpunan mahasiswa S1 Teknik Informatika Universitas Tadulako, Palu.
- Sasaran: mahasiswa dan calon mahasiswa Informatika UNTAD, serta organisasi, instansi, sponsor, dan usaha yang butuh kerja sama atau jasa.
- Konversi: pengajuan layanan, pesan di Kontak, dan aspirasi.

## Strategi yang dipilih

| Strategi | Alasan |
|---|---|
| Local SEO | Pencarian yang relevan memuat nama atau tempat, mis. "HMTI UNTAD" atau "himpunan informatika Untad Palu". |
| GEO/AIO | Fakta himpunan ini jarang ada di sumber lain, jadi situs ini sebaiknya mudah dikutip mesin jawaban AI. |
| CRO | Formulir dan kode pelacakan sudah ada. Yang kurang adalah bukti dan kejelasan sebelum formulir. |

SXO tidak dikerjakan terpisah karena alur baca dan posisi tombol sudah masuk CRO.

## Temuan

### Perlu keputusan pengurus

1. **Judul utama beranda tidak menyebut siapa kita.** Satu-satunya h1 adalah "We Make A Better Future". Nama himpunan hanya ada di baris kecil di atasnya.
2. **Judul beranda di Google tidak memuat singkatan "HMTI UNTAD"**, padahal itu nama yang paling mungkin diketik orang.
3. **Nama bidang tidak konsisten.** Nama resmi memakai "Teknik Informatika", sedangkan tagline memakai "Teknologi Informasi". Mesin pencari dan AI bisa menganggapnya dua hal berbeda.
4. **Halaman layanan tipis.** `/layanan/jasa-website` hanya sekitar 145 kata termasuk navigasi. Cakupan, waktu pengerjaan, dan contoh hasil belum ada.
5. **Bukti hasil kerja tidak ada di halaman jasa.** Enam karya di `/riset/karya` tidak ditautkan dari halaman Jasa Website.
6. **FAQ baru empat dan soal organisasi.** Pertanyaan calon klien (biaya, waktu, cara mulai) belum terjawab.
7. **FAQ inventaris menyuruh pihak luar menyertakan foto KTP/KTM.** Ini hambatan bagi pemohon sekaligus data pribadi yang harus dijaga. Pertimbangkan apakah surat resmi sudah cukup.
8. **Prestasi masih kosong**, karena tiga datanya masih contoh dan sengaja disaring.

### Sudah diperbaiki di kode

- Description dan canonical kini ada di semua halaman yang diperiksa, dan tidak ada judul yang dobel.
- Setiap halaman punya tepat satu h1. Urutan heading di `/riset/karya` tidak lagi melompat dari h1 ke h3.
- Schema baru: `BreadcrumbList` di halaman dalam, `Service` di 8 layanan, `CreativeWork` di 6 karya, `FAQPage` di `/layanan`, `ItemList` di Prestasi. `Organization` ditambah tanggal berdiri, wilayah, dan bidang.
- Album dan halaman Prestasi masuk sitemap.
- Teks tirai pembuka ditandai agar tidak dikutip sebagai cuplikan Google.
- Alamat admin tidak lagi disebut di robots.txt.

`FAQPage` membantu mesin memahami isi, tetapi tidak menjamin tampilan khusus di Google. Schema harga tidak dipasang karena harga tidak dipublikasikan.

## Contoh copy (belum dipasang)

**Beranda.** Motto tetap tampil besar, tetapi h1 dipindah ke kalimat yang menyebut nama.

- Judul di Google: `HMTI UNTAD | Himpunan Mahasiswa Teknik Informatika Universitas Tadulako`
- h1: `Himpunan Mahasiswa Teknik Informatika Universitas Tadulako`
- Subjudul: `Rumah mahasiswa S1 Teknik Informatika UNTAD di Palu sejak 2014. Lihat program kerja kami, atau ajak kami bekerja sama.`
- Tombol: `Lihat kegiatan` dan `Ajukan layanan`

**Layanan**

- h1: `Kerja sama dan jasa teknologi dari mahasiswa Informatika UNTAD`
- Subjudul: `Ajak kami mengisi acara, menjadi media partner, atau mengerjakan website dan desain. Permintaanmu ditinjau pengurus dan bisa dilacak dengan kode.`
- Tombol: `Ajukan kerja sama` dan `Lihat jasa`

**Jasa Website**

- h1: `Jasa pembuatan website di Palu oleh mahasiswa Informatika UNTAD`
- Subjudul: `Website profil, landing page, atau sistem sederhana untuk organisasi dan usaha. Lihat dulu yang sudah kami buat.`
- Tombol: `Ceritakan kebutuhanmu` dan `Lihat karya`

**FAQ tambahan.** Jawabannya harus dari pengurus:

- Berapa biaya pembuatan website atau desain?
- Berapa lama pengerjaannya?
- Apakah usaha di luar kampus boleh memakai jasa HMTI?
- Apa saja bentuk sponsor kegiatan HMTI?
- Apa yang terjadi setelah permintaan dikirim?

## Kode siap pakai

Judul beranda, di `generateMetadata` pada `src/app/(site)/layout.tsx`:

```tsx
const title = `${settings.orgName || 'HMTI UNTAD'} | ${settings.orgFullName}`
```

Tautan bukti di halaman Jasa Website, di `src/app/(site)/layanan/[service]/page.tsx` sebelum formulir:

```tsx
{service.slug === 'jasa-website' && (
  <p>
    <Link href="/riset/karya" className="text-link hover:underline">Lihat website dan sistem yang sudah kami buat →</Link>
  </p>
)}
```

## Urutan yang disarankan

1. Setujui judul Google dan h1 beranda, lalu samakan "Teknik Informatika" di tagline.
2. Tautkan karya ke Jasa Website dan jawab lima FAQ baru.
3. Isi prestasi asli lewat admin.
4. Daftarkan situs ke Google Search Console, kirim `sitemap.xml`, dan catat angka awal. Tanpa ini, hasil perubahan tidak bisa diukur.
5. Samakan nama, alamat, dan tautan situs di Instagram dan Google Business Profile bila himpunan punya.
