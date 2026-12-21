/** Laporan keuangan 3 bulanan. Tanpa akses database, supaya dipakai bersama oleh admin dan halaman publik. */
import { byDepartment, type BudgetItem, totalOf, withUse } from './budget'
import { balanceOf, type LedgerAccount, type LedgerTx, ledgerForYear, totalsBy } from './finance'
import { EXPENSE_TYPES, INCOME_SOURCES } from './finance-options'

export type ReportRow = { label: string; value: number }
/** Angka yang dibekukan saat laporan dibuat. Hanya jumlah: tanpa nama orang, uraian transaksi, nama kas, atau bukti. */
export type ReportData = {
  opening: number
  income: number
  expense: number
  closing: number
  sources: ReportRow[]
  expenses: ReportRow[]
  budget: { amount: number; used: number; departments: { name: string; amount: number | null; used: number }[] } | null
}

export const QUARTERS = [
  { value: 1, label: 'Januari sampai Maret', end: '03-31' },
  { value: 2, label: 'April sampai Juni', end: '06-30' },
  { value: 3, label: 'Juli sampai September', end: '09-30' },
  { value: 4, label: 'Oktober sampai Desember', end: '12-31' },
] as const

export const reportTitle = (year: number, quarter: number) => `${QUARTERS[quarter - 1]?.label ?? ''} ${year}`
export const quarterStart = (year: number, quarter: number) => `${year}-${String(quarter * 3 - 2).padStart(2, '0')}-01`
export const quarterEnd = (year: number, quarter: number) => `${year}-${QUARTERS[quarter - 1].end}`
/** Triwulan terakhir yang sudah selesai pada hari ini (YYYY-MM-DD). */
export function lastQuarter(today: string) {
  const year = Number(today.slice(0, 4))
  const quarter = Math.ceil(Number(today.slice(5, 7)) / 3) - 1
  return quarter ? { year, quarter } : { year: year - 1, quarter: 4 }
}

export function buildReport(accounts: LedgerAccount[], txs: LedgerTx[], budgets: BudgetItem[], year: number, quarter: number): ReportData {
  const start = quarterStart(year, quarter)
  const end = quarterEnd(year, quarter)
  const until = txs.filter((t) => t.day <= end)
  const own = ledgerForYear(accounts, until, year).rows.map((r) => r.tx).filter((t) => t.day >= start)
  const sum = (type: LedgerTx['type']) => own.reduce((s, t) => (t.type === type ? s + t.amount : s), 0)
  const rows = (type: 'masuk' | 'keluar', options: { label: string; value: string }[]) =>
    totalsBy(own, type, (t) => (t.category === 'kegiatan' ? 'Dana pelaksanaan kegiatan' : options.find((o) => o.value === t.category)?.label) ?? 'Lainnya').map(([label, value]) => ({ label, value }))
  const plan = withUse(budgets, until)
  return {
    opening: balanceOf(accounts, txs.filter((t) => t.day < start)),
    income: sum('masuk'),
    expense: sum('keluar'),
    closing: balanceOf(accounts, until),
    sources: rows('masuk', INCOME_SOURCES),
    expenses: rows('keluar', EXPENSE_TYPES),
    budget: plan.length
      ? {
          ...totalOf(plan),
          departments: byDepartment(plan).map((g) => ({ name: g.department, amount: g.flexible ? null : g.amount, used: g.flexible ? g.rows.reduce((s, r) => s + r.used, 0) : g.used })),
        }
      : null,
  }
}

export const sameReport = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
