/**
 * Bentuk data dasbor dan hitungan kecilnya. Tanpa akses database: tiga tampilan (Bento, Meja kerja, Laporan) menggambar
 * data yang sama dari sini.
 */
import type { GroupKey, NavGroup } from './admin-groups'

export const VIEWS = [
  { value: 'bento', label: 'Bento', hint: 'Ubin berbagai ukuran, yang terpenting paling besar' },
  { value: 'kerja', label: 'Meja kerja', hint: 'Tugas lebih dulu, angka di samping' },
  { value: 'laporan', label: 'Laporan', hint: 'Ringkas dan berurutan, cocok untuk rapat' },
] as const
export type View = (typeof VIEWS)[number]['value']
export const VIEW_PREFERENCE = 'hmti-tampilan'
export const toView = (v: unknown): View => VIEWS.find((x) => x.value === v)?.value ?? 'bento'

export type Point = { label: string; full: string; value: number }
export type Chart = { title: string; note?: string; empty?: string } & (
  | { kind: 'line'; points: Point[] }
  | { kind: 'duo'; points: (Point & { out: number })[] }
  | { kind: 'columns'; points: Point[]; unit: string }
  | { kind: 'bars'; rows: { label: string; value: number; href?: string }[]; money?: boolean; tone?: 'out' }
  | { kind: 'status'; rows: { label: string; value: number }[] }
  | { kind: 'progress'; value: number; total: number; unit: string }
)
export type Task = { count: number; label: string; hint: string; href: string; action: string }
export type Figure = { label: string; value: string; note?: string; href?: string; chart?: Chart }
export type Row = { key: string; when?: string; label: string; detail?: string; end?: string; href?: string }
export type List = { title: string; rows: Row[]; empty: string; more?: { label: string; href: string } }
export type Action = { label: string; href: string; download?: boolean; external?: boolean }
export type Section = { key: GroupKey; label: string; status: string; figures: Figure[]; chart?: Chart }
export type Equation = { label: string; value: number }[]

export type Page = {
  title: string
  subtitle: string
  actions: Action[]
  tasks: Task[]
  /** Angka utama. Digambar paling menonjol di ketiga tampilan. */
  hero?: Figure
  /** Saldo awal + masuk - keluar = saldo. Hanya Keuangan. */
  equation?: Equation
  figures: Figure[]
  charts: Chart[]
  lists: List[]
  sections?: Section[]
  years?: { label: string; href: string; current: boolean }[]
  menu: (NavGroup['entities'][number] & { summary?: string; count?: number; create?: string })[]
}

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

/** Selisih hari antara dua kunci YYYY-MM-DD. */
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000)
export const inDays = (n: number) => (n === 0 ? 'hari ini' : n === 1 ? 'besok' : `${n} hari lagi`)

/** Jumlah kejadian per bulan pada satu tahun, dari kunci hari YYYY-MM-DD. */
export function perMonth(days: string[], year: number): Point[] {
  return MONTHS.map((label, i) => {
    const key = `${year}-${String(i + 1).padStart(2, '0')}-`
    return { label, full: `${label} ${year}`, value: days.filter((d) => d.startsWith(key)).length }
  })
}

/** Hitung per kunci, dari yang terbanyak. */
export function tally(keys: string[]) {
  const map = new Map<string, number>()
  for (const k of keys) map.set(k, (map.get(k) ?? 0) + 1)
  return [...map].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value)
}

/** Kejadian tahunan (bulan dan hari sama tiap tahun) berikutnya, terhitung dari hari ini. */
export function nextYearly(day: string, today: string) {
  const thisYear = `${today.slice(0, 4)}${day.slice(4)}`
  return thisYear >= today ? thisYear : `${Number(today.slice(0, 4)) + 1}${day.slice(4)}`
}

export type EditionDay = { status?: string | null; start: string | null; end: string | null }
/** Kegiatan yang statusnya tertinggal: tanggalnya sudah lewat tetapi masih "rencana" atau "berjalan". */
export const isStale = (e: EditionDay, today: string) => {
  const last = e.end ?? e.start
  return Boolean(last && last < today && (e.status === 'rencana' || e.status === 'berjalan') && (e.status === 'rencana' || e.end))
}
