import type { PayloadRequest } from 'payload'
import writeExcelFile, { type Row, type Sheet } from 'write-excel-file/node'

import { FINANCE_ROLES, holdsRole } from '../access'
import { EXPENSE_TYPES, INCOME_SOURCES } from './finance-options'
import { type LedgerAccount, type LedgerTx, ledgerForYear, totalsBy } from './finance'
import { loadBudgets, loadLedger } from './finance-data'
import { type BudgetRow, byDepartment, totalOf, withUse } from './budget'

const HEAD = { fontWeight: 'bold', backgroundColor: '#3E4094', textColor: '#FFFFFF', wrap: true, alignVertical: 'center' } as const
const head = (value: string, right = false) => ({ value, type: String, ...HEAD, ...(right && { align: 'right' as const }) })
const text = (value?: string | null, bold = false) => ({ value: value ?? '', type: String, wrap: true, ...(bold && { fontWeight: 'bold' as const }) })
const title = (value: string) => ({ value, type: String, fontWeight: 'bold' as const, fontSize: 14 })
const plain = (value: string) => ({ value, type: String })
const money = (value: number, bold = false) => ({ value, type: Number, format: '#,##0', ...(bold && { fontWeight: 'bold' as const }) })
const day = (key: string) => ({ value: new Date(`${key}T00:00:00Z`), type: Date, format: 'dd/mm/yyyy' })

const labels = new Map<string, string>()
for (const o of EXPENSE_TYPES) labels.set(`keluar:${o.value}`, o.label)
for (const o of INCOME_SOURCES) labels.set(`masuk:${o.value}`, o.label)
const categoryOf = (t: LedgerTx) => (t.category && labels.get(`${t.type}:${t.category}`)) || 'Belum dikelompokkan'

/** Nama sheet Excel: maksimal 31 huruf, tanpa \ / ? * [ ] :, dan tidak boleh kembar. */
function sheetName(name: string, used: Set<string>) {
  const base = name.replace(/[\\/?*[\]:']/g, ' ').trim().slice(0, 28) || 'Kas'
  let out = base
  for (let i = 2; used.has(out.toLowerCase()); i++) out = `${base.slice(0, 26)} ${i}`
  used.add(out.toLowerCase())
  return out
}

/** Buku kas setahun: sheet gabungan berformat Buku Bendahara (SOP Bab VII), satu sheet per kas, dan rekap. */
export async function buildWorkbook(accounts: LedgerAccount[], txs: LedgerTx[], year: number, budgets: BudgetRow[] = []): Promise<Buffer> {
  const nameOf = new Map(accounts.map((a) => [a.id, a.name]))
  const used = new Set<string>()

  const book = (name: string, accountId?: number): Sheet<never> => {
    const l = ledgerForYear(accounts, txs, year, accountId)
    const data: Row[] = [
      [title(`${name}, HMTI UNTAD ${year}`)],
      [plain('Hanya transaksi yang sudah tercatat. Nilai dalam rupiah.')],
      [],
      [head('No'), head('Tanggal'), head('Uraian'), head('Pemasukan', true), head('Pengeluaran', true), head('Saldo', true), head('Keterangan'), head('Nomor')],
      [null, null, text('Saldo awal', true), null, null, money(l.opening, true), null, null],
      ...l.rows.map(({ tx, income, expense, balance }, i): Row => {
        const move = tx.type === 'pindah' ? `Pindah kas ${nameOf.get(tx.account)} ke ${nameOf.get(tx.toAccount ?? 0)}${accountId === undefined ? `: ${tx.amount.toLocaleString('id-ID')}` : ''}` : categoryOf(tx)
        return [
          { value: i + 1, type: Number },
          day(tx.day),
          text(tx.description),
          income ? money(income) : null,
          expense ? money(expense) : null,
          money(balance),
          text([move, tx.activity, tx.party, tx.note].filter(Boolean).join('; ')),
          text(tx.number),
        ]
      }),
      [null, null, text('Jumlah', true), money(l.income, true), money(l.expense, true), money(l.closing, true), null, null],
    ] as Row[]
    return {
      sheet: sheetName(name, used),
      data,
      columns: [5, 12, 38, 16, 16, 16, 44, 16].map((width) => ({ width })),
      stickyRowsCount: 4,
      orientation: 'landscape',
    } as unknown as Sheet<never>
  }

  const inYear = txs.filter((t) => t.day.startsWith(`${year}-`))
  const all = ledgerForYear(accounts, txs, year)
  const activity = (t: LedgerTx) => t.activity ?? 'Kas umum himpunan'
  const block = (label: string, rows: [string, number][]): Row[] => [
    [head(label), head('Jumlah', true)],
    ...rows.map(([k, v]): Row => [text(k), money(v)]),
    [text('Total', true), money(rows.reduce((s, [, v]) => s + v, 0), true)],
    [],
  ]
  const recap: Row[] = [
    [title(`Rekap keuangan HMTI UNTAD ${year}`)],
    [],
    [text('Saldo awal'), money(all.opening)],
    [text('Total pemasukan'), money(all.income)],
    [text('Total pengeluaran'), money(all.expense)],
    [text('Saldo akhir', true), money(all.closing, true)],
    [],
    ...block('Pemasukan menurut sumber dana', totalsBy(inYear, 'masuk', categoryOf)),
    ...block('Pengeluaran menurut jenis belanja', totalsBy(inYear, 'keluar', categoryOf)),
    ...block('Pemasukan menurut kegiatan', totalsBy(inYear, 'masuk', activity)),
    ...block('Pengeluaran menurut kegiatan', totalsBy(inYear, 'keluar', activity)),
  ]

  const total = totalOf(budgets)
  const plan: Row[] = [
    [title(`Pagu anggaran kegiatan HMTI UNTAD ${year}`)],
    [plain('Sudah diambil = uang keluar yang tercatat, dikurangi sisa dana yang kembali.')],
    [],
    [head('Tanggal'), head('Uraian'), head('Pagu', true), head('Sudah diambil', true), head('Sisa', true)],
    ...byDepartment(budgets).flatMap((g): Row[] => [
      [null, text(g.department, true), ...(g.flexible ? [null, null, null] : [money(g.amount, true), money(g.used, true), money(g.amount - g.used, true)])],
      ...g.rows.map((r): Row => [r.agreedOn ? day(r.agreedOn) : null, text(r.name), r.amount === null ? text('Fleksibel') : money(r.amount), money(r.used), r.left === null ? null : money(r.left)]),
    ]),
    [null, text('Total', true), money(total.amount, true), money(total.used, true), money(total.amount - total.used, true)],
  ] as Row[]

  const sheets = [book('Buku Bendahara'), ...(budgets.length ? [{ sheet: sheetName('Anggaran', used), data: plan, columns: [{ width: 12 }, { width: 42 }, { width: 18 }, { width: 18 }, { width: 18 }] }] : []), { sheet: sheetName('Rekap', used), data: recap, columns: [{ width: 46 }, { width: 18 }] }, ...accounts.map((a) => book(a.name, a.id))]
  return writeExcelFile(sheets as Parameters<typeof writeExcelFile>[0] as never).toBuffer()
}

/** GET /api/finance-transactions/buku-kas?tahun=2026. Hanya role keuangan. */
export async function bukuKasHandler(req: PayloadRequest): Promise<Response> {
  if (!holdsRole(req.user, ...FINANCE_ROLES)) return Response.json({ error: 'Tidak diizinkan.' }, { status: 403 })
  const year = Number(req.searchParams?.get('tahun'))
  if (!Number.isInteger(year) || year < 2000 || year > 2100) return Response.json({ error: 'Tahun tidak sesuai.' }, { status: 400 })
  const { accounts, txs } = await loadLedger(req.payload, req)
  const { docs } = await req.payload.find({ collection: 'periods', where: { year: { equals: year } }, limit: 1, depth: 0, req })
  const budgets = docs[0] ? withUse(await loadBudgets(req.payload, docs[0].id, req), txs) : []
  const file = await buildWorkbook(accounts, txs, year, budgets)
  return new Response(new Uint8Array(file), {
    headers: {
      'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'content-disposition': `attachment; filename="buku-kas-hmti-${year}.xlsx"`,
      'cache-control': 'private, no-store',
      'x-content-type-options': 'nosniff',
    },
  })
}
