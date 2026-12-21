/** Uang keluar, sisa dana yang kembali, dan koreksinya boleh memakai pos anggaran. */
export const usesBudget = (type?: string | null, source?: string | null) => type === 'keluar' || (type === 'masuk' && (source === 'sisa' || source === 'koreksi'))

/** Sumber dana menurut AD Pasal 15, ditambah iuran (SOP Bab VII) dan sumber yang muncul di LPJ kegiatan. */
export const INCOME_SOURCES = [
  { label: 'Dana kelembagaan fakultas', value: 'fakultas' },
  { label: 'Kewirausahaan', value: 'kewirausahaan' },
  { label: 'Sponsor', value: 'sponsor' },
  { label: 'Donatur', value: 'donatur' },
  { label: 'Kemitraan', value: 'kemitraan' },
  { label: 'Iuran anggota', value: 'iuran' },
  { label: 'Pendaftaran peserta', value: 'pendaftaran' },
  { label: 'Penggantian biaya (reimburse)', value: 'reimburse' },
  { label: 'Pengembalian sisa dana kegiatan', value: 'sisa' },
  { label: 'Koreksi catatan', value: 'koreksi' },
  { label: 'Lainnya', value: 'lainnya' },
]
export const EXPENSE_TYPES = [
  { label: 'Dana kegiatan untuk PJ', value: 'kegiatan' },
  { label: 'Acara', value: 'acara' },
  { label: 'Konsumsi', value: 'konsumsi' },
  { label: 'Perlengkapan dan sewa', value: 'perlengkapan' },
  { label: 'Publikasi dan dokumentasi', value: 'publikasi' },
  { label: 'Administrasi dan cetak', value: 'administrasi' },
  { label: 'Transportasi', value: 'transportasi' },
  { label: 'Honor dan hadiah', value: 'honor' },
  { label: 'Inventaris', value: 'inventaris' },
  { label: 'Koreksi catatan', value: 'koreksi' },
  { label: 'Lainnya', value: 'lainnya' },
]
