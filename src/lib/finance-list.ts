/** Penyaringan dan pengelompokan daftar Buku kas. Tanpa akses database. */
import { balanceOf, type LedgerAccount, type LedgerTx } from './finance'

export type ListItem = LedgerTx & { id: number; status: 'draf' | 'tercatat' | 'batal'; budgetName?: string | null }
export type ListTab = 'semua' | 'draf' | 'tanpa-bukti'

/** Draf yang belum bisa dicatat karena belum ada notanya. Pindah kas tidak wajib memakai bukti. */
export const lacksReceipt = (t: ListItem) => t.status === 'draf' && t.type !== 'pindah' && t.receipts === 0

export const inTab = (t: ListItem, tab: ListTab) => (tab === 'draf' ? t.status === 'draf' : tab === 'tanpa-bukti' ? lacksReceipt(t) : true)

/** Setiap kata harus ada di nomor, uraian, nama, kegiatan, atau keterangan. Angka seperti 150.000 dicocokkan dengan jumlah. */
export function matches(t: ListItem, query: string): boolean {
  const text = [t.number, t.description, t.party, t.activity, t.budgetName, t.note].filter(Boolean).join(' ').toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word) || (/^(rp)?[\d.]+$/.test(word) && word.replace(/\D/g, '') === String(t.amount)))
}

export type MonthGroup = { month: string; items: ListItem[]; income: number; expense: number; closing: number }

/**
 * Kelompok per bulan, terbaru dulu. Masuk, keluar, dan saldo akhir selalu dari seluruh transaksi tercatat bulan itu,
 * jadi draf dan transaksi yang dibatalkan tidak ikut dihitung walau tampil di daftar.
 */
export function groupByMonth(shown: ListItem[], accounts: LedgerAccount[], recorded: LedgerTx[]): MonthGroup[] {
  const months = new Map<string, ListItem[]>()
  for (const t of [...shown].sort((a, b) => b.day.localeCompare(a.day) || b.number.localeCompare(a.number))) {
    const month = t.day.slice(0, 7)
    months.set(month, [...(months.get(month) ?? []), t])
  }
  return [...months].map(([month, items]) => {
    const own = recorded.filter((t) => t.day.startsWith(month))
    const sum = (type: LedgerTx['type']) => own.reduce((s, t) => (t.type === type ? s + t.amount : s), 0)
    return { month, items, income: sum('masuk'), expense: sum('keluar'), closing: balanceOf(accounts, recorded.filter((t) => t.day.slice(0, 7) <= month)) }
  })
}
