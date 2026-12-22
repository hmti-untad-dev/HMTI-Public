/** Karya RINOYA: status produk dan aturan kecil yang dipakai collection dan halaman. */
export const WORK_STATUSES = [
  { value: 'dikembangkan', label: 'Dalam pengembangan' },
  { value: 'prototipe', label: 'Prototipe' },
  { value: 'uji-coba', label: 'Uji coba' },
  { value: 'dijadwalkan', label: 'Dijadwalkan rilis' },
  { value: 'aktif', label: 'Aktif' },
  { value: 'nonaktif', label: 'Tidak aktif lagi' },
] as const

export const statusLabel = (value?: string | null) => WORK_STATUSES.find((s) => s.value === value)?.label ?? ''

/** Urutan tampil: `order` kecil dulu (kosong = 0), seri diurut nama. */
export const sortWorks = <T extends { name: string; order?: number | null }>(list: readonly T[]): T[] =>
  [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name, 'id'))

/** Karya lain untuk halaman detail: tanpa yang sedang dibuka, maksimal 3. */
export const otherWorks = <T extends { id: number }>(list: readonly T[], currentId: number, max = 3): T[] =>
  list.filter((w) => w.id !== currentId).slice(0, max)

/** Validasi Payload: tautan opsional, tapi bila diisi wajib https:// (juga menolak javascript:). */
export const httpsUrlError = (value: unknown): true | string =>
  !value || (typeof value === 'string' && value.trim().startsWith('https://')) || 'Tautan harus diawali https://'

/** `/riset/karya` rute statis, jadi riset ber-slug "karya" tidak bisa dibuka. */
export const researchSlugError = (value: unknown): true | string =>
  typeof value === 'string' && value.trim().toLowerCase() === 'karya' ? 'Slug ini dipakai halaman Karya.' : true
