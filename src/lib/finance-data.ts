import type { Payload, PayloadRequest, TypedUser } from 'payload'

import type { FinanceTransaction } from '@/payload-types'

import { dayKey } from './activity-core'
import { buildReport, type ReportData } from './finance-report'
import type { BudgetItem } from './budget'
import type { LedgerAccount, LedgerTx } from './finance'
import type { FormValues } from './finance-form'

const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : (v as number))

/* eslint-disable @typescript-eslint/no-explicit-any */
export function toLedgerTx(d: any): LedgerTx {
  return {
    number: d.number ?? '',
    day: dayKey(d.date),
    type: d.type,
    amount: d.amount,
    account: idOf(d.account),
    toAccount: d.toAccount ? idOf(d.toAccount) : null,
    description: d.description ?? '',
    category: d.source ?? d.expenseType ?? null,
    activity: d.edition && typeof d.edition === 'object' ? d.edition.title : null,
    budget: d.budget ? idOf(d.budget) : null,
    party: d.party,
    receipts: d.receipts?.length ?? 0,
    note: d.note,
  }
}

/** Semua kas dan transaksi yang sudah tercatat. Pemanggil wajib memeriksa role lebih dulu. */
export async function loadLedger(payload: Payload, req?: PayloadRequest): Promise<{ accounts: LedgerAccount[]; txs: LedgerTx[] }> {
  const a = await payload.find({ collection: 'cash-accounts', sort: 'id', pagination: false, depth: 0, req })
  const t = await payload.find({ collection: 'finance-transactions', where: { status: { equals: 'tercatat' } }, pagination: false, depth: 1, req })
  return {
    accounts: a.docs.map(({ id, name, openingBalance }) => ({ id, name, openingBalance })),
    txs: t.docs.map(toLedgerTx),
  }
}

/** Pos anggaran satu periode, urut menurut departemen. Pemanggil wajib memeriksa role lebih dulu. */
export async function loadBudgets(payload: Payload, period: number, req?: PayloadRequest): Promise<BudgetItem[]> {
  const { docs } = await payload.find({ collection: 'budgets', where: { period: { equals: period } }, sort: 'id', pagination: false, depth: 1, req })
  return docs.map((b) => ({
    id: b.id,
    name: b.name,
    department: typeof b.department === 'object' ? b.department.name : 'Lainnya',
    amount: b.flexible ? null : (b.amount ?? 0),
    edition: b.edition ? idOf(b.edition) : null,
    agreedOn: b.agreedOn ? dayKey(b.agreedOn) : null,
  }))
}

/** Angka laporan satu triwulan menurut Buku kas saat ini. */
export async function loadReport(payload: Payload, year: number, quarter: number, req?: PayloadRequest): Promise<ReportData> {
  const { accounts, txs } = await loadLedger(payload, req)
  const { docs } = await payload.find({ collection: 'periods', where: { year: { equals: year } }, limit: 1, depth: 0, req })
  return buildReport(accounts, txs, docs[0] ? await loadBudgets(payload, docs[0].id, req) : [], year, quarter)
}

/**
 * Isian formulir untuk mengoreksi transaksi yang sudah tercatat: kebalikannya, dengan bukti yang sama. Null bila
 * transaksinya tidak ada, belum tercatat, atau tidak boleh dilihat pengguna ini.
 */
export async function reversalOf(payload: Payload, user: TypedUser | undefined, id: number): Promise<Partial<FormValues> | null> {
  if (!Number.isInteger(id) || id <= 0) return null
  const t = await payload.findByID({ collection: 'finance-transactions', id, depth: 1, user, overrideAccess: false, disableErrors: true })
  if (t?.status !== 'tercatat') return null
  const base = { ...toFormValues(t), date: dayKey(new Date()), note: '', corrects: t.id, description: `Koreksi ${t.number}: ${t.description}`.slice(0, 200) }
  if (t.type === 'pindah') return { ...base, account: base.toAccount, toAccount: base.account }
  return t.type === 'masuk' ? { ...base, type: 'keluar', expenseType: 'koreksi', source: '' } : { ...base, type: 'masuk', source: 'koreksi', expenseType: '' }
}

const ref = (v: unknown) => (v ? String(idOf(v)) : '')

/** Dokumen (depth 1) menjadi nilai formulir. */
export function toFormValues(t: FinanceTransaction): FormValues {
  return {
    type: t.type,
    amount: String(t.amount),
    date: dayKey(t.date),
    description: t.description,
    account: ref(t.account),
    toAccount: ref(t.toAccount),
    source: t.source ?? '',
    expenseType: t.expenseType ?? '',
    party: t.party ?? '',
    budget: ref(t.budget),
    edition: ref(t.edition),
    period: ref(t.period),
    note: t.note ?? '',
    corrects: t.corrects ? idOf(t.corrects) : null,
    receipts: (t.receipts ?? []).flatMap((f) =>
      typeof f === 'object' ? [{ id: f.id, name: f.label || f.filename || 'Bukti', url: f.url ?? null, image: Boolean(f.mimeType?.startsWith('image/')) }] : [],
    ),
  }
}
