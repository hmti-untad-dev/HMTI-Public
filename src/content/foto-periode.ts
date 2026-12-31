/**
 * Foto berjalan di halaman Kepengurusan untuk periode tanpa nama kabinet (periode berkabinet memakai AllBlueSection
 * atau NewEraSection). Berkas ada di public/periode/<tahun>. Tambah foto cukup dengan menambah baris di sini.
 *
 * 2024 belum ditampilkan: foto highlight pertamanya sudah disimpan di public/periode/2024/dongi-dongi.webp (1200x840),
 * menunggu foto lain periode itu.
 */
export type FotoPeriode = { src: string; alt: string; w: number; h: number }

export const FOTO_PERIODE: Record<number, FotoPeriode[]> = {
  2023: [
    { src: '/periode/2023/pengurus.webp', alt: 'Foto bersama pengurus HMTI UNTAD 2023 dengan kemeja himpunan', w: 1200, h: 849 },
    { src: '/periode/2023/kunjungan.webp', alt: 'Pengurus HMTI berfoto bersama aparat setempat di depan gedung dengan spanduk himpunan', w: 904, h: 646 },
    { src: '/periode/2023/gaya-bebas.webp', alt: 'Foto bersama pengurus HMTI UNTAD 2023 bergaya bebas dengan kemeja himpunan', w: 1200, h: 857 },
    { src: '/periode/2023/diskusi.webp', alt: 'Peserta menyimak dan berdiskusi dalam kegiatan bersama pengurus HMTI', w: 904, h: 646 },
    { src: '/periode/2023/kaus-putih.webp', alt: 'Foto bersama pengurus HMTI UNTAD 2023 bergaya santai dengan pakaian putih', w: 1200, h: 798 },
    { src: '/periode/2023/dies-9.webp', alt: 'Foto bersama pada malam puncak Dies Natalis ke-9 HMTI UNTAD, 25 November 2023', w: 1200, h: 677 },
    { src: '/periode/2023/ulang-tahun-9.webp', alt: 'Pengurus dan dosen merayakan ulang tahun ke-9 HMTI UNTAD, 30 Mei 2023', w: 1200, h: 800 },
  ],
}
