/** Hitungan anggaran. Tanpa akses database. Semua nilai rupiah bulat. */
import type { LedgerTx } from './finance'

export type BudgetItem = { id: number; name: string; department: string; amount: number | null; edition: number | null; agreedOn: string | null }
export type BudgetRow = BudgetItem & { used: number; left: number | null }
export type BudgetGroup = { department: string; rows: BudgetRow[]; amount: number; used: number; flexible: boolean }

/** Dana yang sudah diambil dari satu pos: uang keluar dikurangi sisa dana yang dikembalikan. `txs` hanya yang tercatat. */
export const usedOf = (txs: LedgerTx[], id: number) => txs.reduce((s, t) => (t.budget === id ? s + (t.type === 'keluar' ? t.amount : t.type === 'masuk' ? -t.amount : 0) : s), 0)

export const withUse = (items: BudgetItem[], txs: LedgerTx[]): BudgetRow[] =>
  items.map((b) => {
    const used = usedOf(txs, b.id)
    return { ...b, used, left: b.amount === null ? null : b.amount - used }
  })

/** Kelompok per departemen menurut urutan pos. Pos tanpa batas tidak ikut menambah jumlah pagu dan dana terpakainya. */
export function byDepartment(rows: BudgetRow[]): BudgetGroup[] {
  const map = new Map<string, BudgetRow[]>()
  for (const r of rows) map.set(r.department, [...(map.get(r.department) ?? []), r])
  return [...map].map(([department, list]) => ({ department, rows: list, ...totalOf(list), flexible: list.every((r) => r.amount === null) }))
}

export function totalOf(rows: BudgetRow[]) {
  const capped = rows.filter((r) => r.amount !== null)
  return { amount: capped.reduce((s, r) => s + (r.amount ?? 0), 0), used: capped.reduce((s, r) => s + r.used, 0) }
}
