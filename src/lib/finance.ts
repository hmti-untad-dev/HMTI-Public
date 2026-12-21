/**
 * Hitungan buku kas. Tanpa akses database, supaya aturan saldo mudah diuji dan dipakai bersama oleh panel
 * ringkasan, pencatatan, dan berkas Excel. Semua nilai rupiah bulat.
 */
export type LedgerAccount = { id: number; name: string; openingBalance: number }
export type LedgerTx = {
  number: string
  /** YYYY-MM-DD menurut WITA. */
  day: string
  type: 'masuk' | 'keluar' | 'pindah'
  amount: number
  account: number
  toAccount?: number | null
  description: string
  category?: string | null
  activity?: string | null
  /** Pos anggaran yang dipakai. */
  budget?: number | null
  party?: string | null
  receipts: number
  note?: string | null
}

/** Pengaruh satu transaksi pada satu kas. Tanpa accountId: pengaruh pada seluruh kas (pindah kas = 0). */
export function effect(tx: LedgerTx, accountId?: number): number {
  if (accountId === undefined) return tx.type === 'masuk' ? tx.amount : tx.type === 'keluar' ? -tx.amount : 0
  if (tx.type === 'pindah') return (tx.toAccount === accountId ? tx.amount : 0) - (tx.account === accountId ? tx.amount : 0)
  return tx.account === accountId ? effect(tx) : 0
}

export const byDay = (a: LedgerTx, b: LedgerTx) => a.day.localeCompare(b.day) || a.number.localeCompare(b.number)

export function balanceOf(accounts: LedgerAccount[], txs: LedgerTx[], accountId?: number): number {
  const opening = accounts.filter((a) => accountId === undefined || a.id === accountId).reduce((s, a) => s + a.openingBalance, 0)
  return txs.reduce((s, t) => s + effect(t, accountId), opening)
}

export type LedgerRow = { tx: LedgerTx; income: number; expense: number; balance: number }

/** Baris Buku Bendahara untuk satu tahun. Saldo awal = saldo pembuka kas + semua transaksi tahun-tahun sebelumnya. */
export function ledgerForYear(accounts: LedgerAccount[], txs: LedgerTx[], year: number, accountId?: number) {
  const sorted = [...txs].sort(byDay)
  const start = `${year}-01-01`
  const opening = balanceOf(accounts, sorted.filter((t) => t.day < start), accountId)
  let balance = opening
  const rows: LedgerRow[] = []
  for (const tx of sorted) {
    if (!tx.day.startsWith(`${year}-`)) continue
    if (accountId !== undefined && tx.account !== accountId && tx.toAccount !== accountId) continue
    const e = effect(tx, accountId)
    balance += e
    rows.push({ tx, income: Math.max(0, e), expense: Math.max(0, -e), balance })
  }
  const income = rows.reduce((s, r) => s + r.income, 0)
  const expense = rows.reduce((s, r) => s + r.expense, 0)
  return { opening, rows, income, expense, closing: balance }
}

/** Uang masuk, keluar, dan saldo akhir tiap bulan pada satu tahun. */
export function monthlyFlow(accounts: LedgerAccount[], txs: LedgerTx[], year: number) {
  const { opening, rows } = ledgerForYear(accounts, txs, year)
  let balance = opening
  return Array.from({ length: 12 }, (_, i) => {
    const key = `${year}-${String(i + 1).padStart(2, '0')}-`
    const month = rows.filter((r) => r.tx.day.startsWith(key))
    const income = month.reduce((s, r) => s + r.income, 0)
    const expense = month.reduce((s, r) => s + r.expense, 0)
    balance += income - expense
    return { income, expense, balance }
  })
}

/** Jumlah per kunci (sumber dana, jenis belanja, atau kegiatan), dari yang terbesar. Pindah kas tidak dihitung. */
export function totalsBy(txs: LedgerTx[], type: 'masuk' | 'keluar', key: (t: LedgerTx) => string) {
  const map = new Map<string, number>()
  for (const t of txs) if (t.type === type) map.set(key(t), (map.get(key(t)) ?? 0) + t.amount)
  return [...map].sort((a, b) => b[1] - a[1])
}

const idr = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })
export const rupiah = (n: number) => `${n < 0 ? '-' : ''}Rp${idr.format(Math.abs(n))}`
