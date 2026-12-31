/**
 * Kredit pembuat situs: terbuka dari tombol "Kredit situs" di footer, atau saat Teemo disapa lima kali.
 * `people` = nama orang (disusun dua kolom), `names` = kelompok atau nama tunggal. Tampil publik: nama saja.
 */
export const KREDIT: { role: string; people?: string[]; names: string[] }[] = [
  { role: 'Dibuat oleh', names: ['Nakita Semesta'] },
  {
    role: 'Bersama',
    people: ['Muhammad Naufal Amar', 'Amirul Maulana Mumba', 'Sifa Sahira', 'Vicram L.', 'Nefaldi', 'Fadil Wirawan Hi Ardin', 'Zahra', 'Alif Apriansyah'],
    names: ['Kepengurusan HMTI UNTAD Kabinet All Blue 2026', 'BPO Periode 2026'],
  },
  { role: 'Powered by', names: ['RINOYA UNTAD'] },
  { role: 'Penjaga arsip', names: ['Pengurus HMTI UNTAD 2014–2026'] },
  { role: 'Ditemani', names: ['Teemo!'] },
]
/** Penutup khusus bagi yang menemukannya lewat Teemo. */
export const KREDIT_PENUTUP = 'Terima kasih sudah menyapa Teemo sampai sini.'
