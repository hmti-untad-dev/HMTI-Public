/** Olahan Referensi LPJ untuk tampilan admin (components/admin/LpjListView). Murni, tanpa Payload. */
export const LPJ_KINDS = [
  { value: 'kepengurusan', label: 'LPJ Kepengurusan', about: 'Laporan akhir satu periode' },
  { value: 'kegiatan', label: 'LPJ Kegiatan', about: 'Laporan panitia satu kegiatan' },
] as const

export const LPJ_STATUS = [
  { value: 'terlaksana', label: 'Terlaksana' },
  { value: 'sebagian', label: 'Terlaksana sebagian' },
  { value: 'tidak', label: 'Tidak terlaksana' },
] as const

export type LpjKind = (typeof LPJ_KINDS)[number]['value']
export type LpjStatus = (typeof LPJ_STATUS)[number]['value']
export type LpjNote = {
  id: number
  title: string
  kind: LpjKind
  year: number
  status: LpjStatus
  program: { id: number; name: string } | null
  department: string | null
  activity: string
  result: string
  obstacles: string
  suggestions: string
  sourceUrl: string | null
}

/** Isian "satu hal per baris" menjadi daftar. */
export const lines = (text?: string | null) => (text ?? '').split('\n').map((l) => l.trim()).filter(Boolean)

/** Semua kata harus ada di catatan, di bagian mana pun. */
export function matchesNote(n: LpjNote, query: string) {
  const text = [n.title, n.program?.name, n.department, n.year, n.activity, n.result, n.obstacles, n.suggestions].join(' ').toLowerCase()
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word))
}

/** Memecah teks menjadi potongan biasa dan potongan yang cocok dengan kata pencarian, untuk disorot. */
export function highlight(text: string, query: string): { text: string; hit: boolean }[] {
  const words = query.split(/\s+/).filter((w) => w.length > 1)
  if (!words.length) return [{ text, hit: false }]
  const pattern = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  return text.split(pattern).flatMap((part, i) => (part ? [{ text: part, hit: i % 2 === 1 }] : []))
}

export const countStatus = (notes: LpjNote[]) => LPJ_STATUS.map((s) => ({ ...s, count: notes.filter((n) => n.status === s.value).length }))

/** Berkas yang paling sering dirujuk catatan satu periode = LPJ induknya. */
export function mainSource(notes: LpjNote[]) {
  const tally = new Map<string, number>()
  for (const { sourceUrl } of notes) if (sourceUrl) tally.set(sourceUrl, (tally.get(sourceUrl) ?? 0) + 1)
  return [...tally].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}

/** Kelompok berurutan sesuai kemunculan pertama. */
export function groupBy<K>(notes: LpjNote[], key: (n: LpjNote) => K): { key: K; notes: LpjNote[] }[] {
  const groups = new Map<K, LpjNote[]>()
  for (const n of notes) groups.set(key(n), [...(groups.get(key(n)) ?? []), n])
  return [...groups].map(([k, list]) => ({ key: k, notes: list }))
}

/** Hanya tautan https yang boleh dibuka dari admin. */
export const safeUrl = (url?: string | null) => (url && /^https:\/\//i.test(url) ? url : null)
