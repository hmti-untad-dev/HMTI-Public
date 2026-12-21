/** Pilihan jenis dan kategori riset. Dipakai formulir admin, filter /riset, dan label kartu. */
export const RESEARCH_KINDS = [
  { label: 'Riset Dasar', value: 'riset-dasar' },
  { label: 'Riset Konten', value: 'riset-konten' },
  { label: 'Temuan', value: 'temuan' },
  { label: 'Artikel', value: 'artikel' },
] as const

export const RESEARCH_CATEGORIES = [
  { label: 'AI', value: 'ai' },
  { label: 'Keamanan Siber', value: 'keamanan-siber' },
  { label: 'Infrastruktur', value: 'infrastruktur' },
  { label: 'AI untuk Lingkungan', value: 'ai-lingkungan' },
] as const

const labelIn = (list: readonly { label: string; value: string }[], value?: string | null) => list.find((o) => o.value === value)?.label ?? ''

export const kindLabel = (value?: string | null) => labelIn(RESEARCH_KINDS, value)
export const categoryLabel = (value?: string | null) => labelIn(RESEARCH_CATEGORIES, value)

/** Hanya alamat Instagram asli, supaya tombol "Lihat di Instagram" tidak bisa mengarah ke situs lain. */
export const isInstagramUrl = (value: unknown) => typeof value === 'string' && /^https:\/\/(www\.)?instagram\.com\/\S+$/.test(value)
export const INSTAGRAM_URL_ERROR = 'Isi dengan tautan Instagram, mis. https://www.instagram.com/p/...'
