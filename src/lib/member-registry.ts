/** Aturan dan penyaringan Pendataan Anggota (buku induk). Tanpa akses database. */

export const MEMBER_STATUS = [
  { label: 'Muda', value: 'muda' },
  { label: 'Biasa', value: 'biasa' },
  { label: 'Demisioner', value: 'demisioner' },
  { label: 'Pasif', value: 'pasif' },
  { label: 'Purna (alumni)', value: 'purna' },
  { label: 'Keluar', value: 'keluar' },
] as const
export type MemberStatus = (typeof MEMBER_STATUS)[number]['value']

export const PRODI = [
  { label: 'Teknik Informatika', value: 'ti' },
  { label: 'Sistem Informasi', value: 'si' },
] as const
export type Prodi = (typeof PRODI)[number]['value']

export type MemberRow = { id: number; name: string; stambuk: string; prodi: Prodi; angkatan: number; algomatik?: string | null; status: MemberStatus; note?: string | null }

export const REGISTRY_TABS = [
  { value: 'semua', label: 'Semua' },
  { value: 'belum-alumni', label: 'Belum alumni' },
  { value: 'alumni', label: 'Alumni' },
  { value: 'keluar', label: 'Keluar' },
  { value: 'perlu-dicek', label: 'Perlu dicek' },
] as const
export type RegistryTab = (typeof REGISTRY_TABS)[number]['value']

/** Status yang belum lulus dan masih tercatat. Pasif termasuk: mahasiswanya belum lulus, hanya tidak ikut kaderisasi. */
export const NOT_ALUMNI: readonly MemberStatus[] = ['muda', 'biasa', 'demisioner', 'pasif']

/** "F55124001" dan "f551 24 001" sama-sama menjadi "F551 24 001". Bentuk lain dibiarkan, hanya dirapikan spasinya. */
export function formatStambuk(v: string): string {
  const m = /^(F\d{3})(\d{2})(\d{3,5})$/.exec(v.replace(/\s/g, '').toUpperCase())
  return m ? `${m[1]} ${m[2]} ${m[3]}` : v.trim().replace(/\s+/g, ' ')
}

/** Baris yang janggal beserta alasannya. Dihitung dari isi data, jadi hilang sendiri setelah datanya dibetulkan. */
export function findIssues(rows: MemberRow[]): Map<number, string> {
  const byStambuk = new Map<string, MemberRow[]>()
  for (const r of rows) byStambuk.set(r.stambuk, [...(byStambuk.get(r.stambuk) ?? []), r])
  const label = new Map<string, string>(MEMBER_STATUS.map((s) => [s.value, s.label]))
  const issues = new Map<number, string>()
  for (const r of rows) {
    const twins = (byStambuk.get(r.stambuk) ?? []).filter((x) => x.id !== r.id)
    if (twins.length) issues.set(r.id, `Stambuk ini juga dipakai ${twins.map((x) => `${x.name} (${label.get(x.status)})`).join(', ')}`)
    else if (!/^F\d{3} \d{2} \d{3,5}$/.test(r.stambuk)) issues.set(r.id, 'Bentuk stambuk tidak lazim')
    else if (/\((?!alm)/i.test(r.name)) issues.set(r.id, 'Nama berisi catatan lain')
    else if (r.status === 'keluar' && !r.note) issues.set(r.id, 'Alasan keluar belum tercatat')
  }
  return issues
}

export const inRegistryTab = (r: MemberRow, tab: RegistryTab, issues: Map<number, string>) =>
  tab === 'alumni' ? r.status === 'purna' : tab === 'belum-alumni' ? NOT_ALUMNI.includes(r.status) : tab === 'keluar' ? r.status === 'keluar' : tab === 'perlu-dicek' ? issues.has(r.id) : true

export type RegistryFilter = { query?: string; angkatan?: number; prodi?: Prodi; status?: MemberStatus }

/** Setiap kata harus ada di nama, Algomatik, atau keterangan. Stambuk dicocokkan tanpa memedulikan spasi. */
export function matchesRegistry(r: MemberRow, f: RegistryFilter): boolean {
  if (f.angkatan && r.angkatan !== f.angkatan) return false
  if (f.prodi && r.prodi !== f.prodi) return false
  if (f.status && r.status !== f.status) return false
  const q = f.query?.trim().toLowerCase()
  if (!q) return true
  if (r.stambuk.replace(/\s/g, '').toLowerCase().includes(q.replace(/\s/g, ''))) return true
  const text = [r.name, r.algomatik, r.note].filter(Boolean).join(' ').toLowerCase()
  return q.split(/\s+/).every((w) => text.includes(w))
}

/** Tiga kelompok untuk warna grafik dan penanda status. Urutannya tetap, supaya warna tiap kelompok tidak berganti. */
export const REGISTRY_GROUPS = [
  { value: 'belum-alumni', label: 'Belum alumni' },
  { value: 'alumni', label: 'Alumni' },
  { value: 'keluar', label: 'Keluar' },
] as const
export type RegistryGroup = (typeof REGISTRY_GROUPS)[number]['value']

export const groupOf = (s: MemberStatus): RegistryGroup => (s === 'purna' ? 'alumni' : s === 'keluar' ? 'keluar' : 'belum-alumni')

export type YearSummary = { angkatan: number; total: number } & Record<RegistryGroup, number>

/** Jumlah per angkatan dan kelompok, dari angkatan terlama. `years` menjaga angkatan yang isinya nol tetap muncul. */
export function summarizeByYear(rows: Pick<MemberRow, 'angkatan' | 'status'>[], years: number[]): YearSummary[] {
  const sums = new Map<number, YearSummary>([...years].sort((a, b) => a - b).map((y) => [y, { angkatan: y, total: 0, 'belum-alumni': 0, alumni: 0, keluar: 0 }]))
  for (const r of rows) {
    const s = sums.get(r.angkatan)
    if (!s) continue
    s.total++
    s[groupOf(r.status)]++
  }
  return [...sums.values()]
}

/** Nomor halaman yang ditampilkan: pertama, terakhir, dan sekitar halaman ini. null = lompatan ("…"). */
export function pageWindow(page: number, pages: number): (number | null)[] {
  const shown = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1)
  return shown.flatMap((n, i) => {
    const gap = i ? n - shown[i - 1] : 1
    // Lompatan yang hanya melewati satu halaman lebih jelas ditulis nomornya.
    return gap === 1 ? [n] : gap === 2 ? [n - 1, n] : [null, n]
  })
}
