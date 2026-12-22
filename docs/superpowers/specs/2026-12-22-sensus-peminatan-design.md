# Rancangan: Sensus Peminatan di halaman Riset

Tanggal: 22 Desember 2026. Sumber data: LPJ Departemen RINOYA 2026, bagian Riset Digital.

## Tujuan

Menampilkan hasil sensus peminatan mahasiswa di `/riset`: bidang minat, kendala belajar, dan jumlah responden.
Pengurus berikutnya bisa menambah sensus baru lewat admin tanpa mengubah kode.

## Data: collection `censuses` ("Sensus Peminatan")

Grup admin **Konten**, satu dokumen per tahun, memakai draft/terbit seperti Riset.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `year` | number, wajib, unik | Tahun sensus; menjadi judul di admin |
| `period` | text | Waktu pengisian, mis. "16 Februari – 4 Maret 2026" |
| `respondents` | number, wajib, min 1 | Jumlah responden |
| `cohorts` | array `{ year: number, count: number }` | Asal angkatan responden |
| `interests` | array `{ name: text, count: number }`, wajib, min 1 | Bidang minat; jumlah pemilih |
| `obstacles` | array `{ text: text }` | Kendala belajar, urut dari yang paling banyak disebut |
| `note` | textarea | Catatan opsional di bawah grafik |

Akses: baca untuk publik hanya yang terbit (staf melihat draft); buat, ubah, dan hapus untuk `humas` dan
`sekretaris` (super admin selalu bisa). Hanya angka agregat yang disimpan: tidak ada nama, NIM, atau jawaban per orang.

Validasi: jumlah per bidang minat tidak boleh melebihi `respondents`; jumlah per angkatan, bila diisi, tidak boleh
melebihi `respondents`.

Isi awal 2026 dari LPJ:

- Responden 18; angkatan 2024: 16, 2023: 1, 2025: 1; pengisian 16 Februari – 4 Maret 2026.
- Minat: Creative & UI/UX 14, Web & App Development 10, Cybersecurity & Networking 4, Intelligent Systems (AI/ML) 4,
  Game Development 3, Internet of Things (IoT) 3.
- Kendala: kurangnya motivasi; kebingungan menentukan langkah awal; keterbatasan perangkat; kurangnya ide dan referensi.
- Catatan: "Responden boleh memilih lebih dari satu bidang."

## Tampilan di `/riset`

Bagian baru **"Minat mahasiswa"** (`id="minat-mahasiswa"`) paling bawah, setelah Digital Digest.

- Satu kalimat pengantar: hasil sensus peminatan RINOYA, dasar pemilihan topik riset.
- Grafik batang mendatar, bidang urut dari jumlah terbanyak, angka tertulis di ujung batang. Gaya, warna, dan tampilan
  tabel mengikuti `MembershipStats` di halaman Tentang; satu seri, satu warna, lolos kontras terang dan gelap.
- Keterangan: jumlah responden, angkatan terbanyak, waktu pengisian, dan catatan.
- Kendala belajar: daftar bernomor di samping grafik pada layar lebar, di bawahnya pada HP.
- Tombol tampilan tabel untuk pembaca layar dan yang ingin angka saja.
- Tautan "Lihat minat mahasiswa ↓" di bawah judul halaman, hanya bila ada sensus yang ditampilkan.

Komponen server-rendered; grafik digambar dengan HTML/CSS, tanpa pustaka grafik baru. Hanya interaksi tampilan tabel
yang butuh komponen klien.

## Perilaku filter

- Tanpa filter tahun: sensus terbit terbaru.
- Dengan `?tahun=`: sensus tahun itu; bila tidak ada, bagian dan tautannya disembunyikan.
- Tahun sensus ikut menjadi pilihan chip tahun.
- Filter kategori, pencarian, dan halaman tidak memengaruhi bagian sensus.

## Data loader dan cache

`getCensuses()` di `src/lib/data.ts`, memakai `getCms` dan tag cache yang sama dengan riset. Hook `afterChange` dan
`afterDelete` memicu revalidasi seperti collection Riset.

## Pemasangan

1. Cadangkan `hmti.db`.
2. Tambah collection, `npx payload generate:types`, `npx tsc --noEmit`.
3. Buat tabel `censuses` dan anak tabelnya (plus versi) sebelum rilis, dengan alur push skema yang biasa; isi data 2026.
4. Build di salinan, uji di port 3300, lalu pindahkan ke situs asli.

Harus selesai sebelum `hmti.db` diunggah ke Hostinger, karena setelah online perubahan skema butuh migrasi.

## Pengujian

- Angka di halaman sama dengan LPJ.
- `?tahun=2025` menyembunyikan bagian sensus; `?tahun=2026` menampilkannya.
- Draft tidak tampil untuk pengunjung.
- Validasi menolak jumlah bidang melebihi responden.
- Lebar 375 px tanpa luber; mode terang dan gelap; tampilan tabel berisi angka yang sama.
- Tidak ada data per orang di HTML halaman.

## Di luar cakupan

Unggah file hasil sensus mentah, grafik perbandingan antartahun, dan persentase. Bisa ditambah bila nanti ada lebih
dari satu sensus.
