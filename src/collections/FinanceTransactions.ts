import { APIError, type CollectionConfig, type FieldAccess, type PayloadRequest } from 'payload'
import { FINANCE_ROLES, hasRole, holdsRole } from '../access'
import { balanceOf, rupiah } from '../lib/finance'
import { bukuKasHandler } from '../lib/finance-excel'
import { EXPENSE_TYPES, INCOME_SOURCES, usesBudget } from '../lib/finance-options'
import { loadLedger, toLedgerTx } from '../lib/finance-data'
import { dayKey } from '../lib/activity-core'
import { RECEIPT_MIME } from './FinanceFiles'

const fail = (message: string): never => {
  throw new APIError(message, 400, null, true)
}
const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : (v as number | null | undefined)) ?? null

const byTreasurer: FieldAccess = ({ req }) => holdsRole(req.user, 'bendahara')
const never: FieldAccess = () => false
const entry = { create: byTreasurer, update: byTreasurer }

type HistoryRow = { at: string; byId?: number | null; by: string; changes: string }

/** Kolom yang perubahannya dicatat beserta nilai lama dan barunya di Riwayat. */
const TRACKED: Record<string, string> = {
  status: 'Status',
  date: 'Tanggal',
  type: 'Jenis',
  amount: 'Jumlah',
  account: 'Kas',
  toAccount: 'Kas tujuan',
  source: 'Sumber dana',
  expenseType: 'Jenis belanja',
  description: 'Uraian',
  party: 'Dari / kepada',
  budget: 'Pos anggaran',
  edition: 'Kegiatan',
  period: 'Periode',
  receipts: 'Bukti',
  note: 'Keterangan',
  cancelReason: 'Alasan batal',
}

function show(key: string, v: unknown): string {
  if (Array.isArray(v)) return v.length ? v.map((x) => `#${idOf(x)}`).join(' ') : '-'
  if (v === null || v === undefined || v === '') return '-'
  if (key === 'amount') return rupiah(Number(v))
  if (key === 'date') return dayKey(String(v))
  if (['account', 'toAccount', 'budget', 'edition', 'period'].includes(key)) return `#${idOf(v)}`
  return String(v)
}

async function nextNumber(req: PayloadRequest, year: string) {
  const prefix = `KAS-${year}-`
  const { docs } = await req.payload.find({ collection: 'finance-transactions', where: { number: { like: prefix } }, sort: '-number', limit: 1, depth: 0, req })
  return `${prefix}${String(Number(docs[0]?.number?.slice(prefix.length) ?? 0) + 1).padStart(4, '0')}`
}

/**
 * Buku kas. Bendahara menyimpan transaksi sebagai draf, mencocokkannya dengan nota, lalu mencatatnya ke buku kas tanpa
 * menunggu persetujuan siapa pun. Yang sudah tercatat atau dibatalkan terkunci dan tidak bisa dihapus; kesalahan
 * diperbaiki dengan transaksi koreksi. Hanya yang tercatat yang masuk hitungan saldo. Ketua Umum dan BPO hanya melihat.
 */
export const FinanceTransactions: CollectionConfig = {
  slug: 'finance-transactions',
  typescript: { interface: 'FinanceTransaction' },
  labels: { singular: 'Transaksi', plural: 'Buku kas' },
  disableDuplicate: true,
  admin: {
    group: 'Keuangan',
    useAsTitle: 'number',
    defaultColumns: ['number', 'date', 'description', 'type', 'amount', 'status'],
    listSearchableFields: ['number', 'description', 'party'],
    components: {
      views: {
        list: { Component: '/components/admin/FinanceListView#FinanceListView' },
        edit: { default: { Component: '/components/admin/FinanceTransactionView#FinanceTransactionView' } },
      },
    },
  },
  defaultSort: '-date',
  access: {
    read: hasRole(...FINANCE_ROLES),
    create: hasRole('bendahara'),
    // Hanya draf yang masih bisa diubah.
    update: ({ req }) => (holdsRole(req.user, 'bendahara') ? { status: { equals: 'draf' } } : false),
    delete: () => false,
  },
  endpoints: [{ path: '/buku-kas', method: 'get', handler: bukuKasHandler }],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
        const prev = operation === 'update' ? originalDoc : undefined
        const doc = { ...prev, ...data }

        if (prev && prev.status !== 'draf') fail('Transaksi ini sudah terkunci. Buat transaksi koreksi bila ada yang salah.')
        if (!prev) data.status = doc.status = 'draf'

        // Kolom yang tidak berlaku untuk jenisnya dikosongkan, supaya tidak ikut terhitung di rekap.
        // Isian yang belum lengkap ditolak oleh validasi kolom setelah hook ini.
        if (!doc.date || Number.isNaN(Date.parse(doc.date)) || !doc.type || !doc.amount) return data

        if (doc.type !== 'masuk') data.source = doc.source = null
        if (doc.type !== 'keluar') data.expenseType = doc.expenseType = null
        if (doc.type !== 'pindah') data.toAccount = doc.toAccount = null

        if (!usesBudget(doc.type, doc.source)) data.budget = doc.budget = null

        if (dayKey(doc.date) > dayKey(new Date())) fail('Tanggal transaksi tidak boleh di masa depan.')
        if (doc.type === 'pindah' && idOf(doc.account) === idOf(doc.toAccount)) fail('Kas asal dan kas tujuan harus berbeda.')

        if (doc.corrects && (!prev || 'corrects' in data)) {
          const target = idOf(doc.corrects) as number
          const original = await req.payload.findByID({ collection: 'finance-transactions', id: target, depth: 0, disableErrors: true, req })
          if (original?.status !== 'tercatat') fail('Yang bisa dikoreksi hanya transaksi yang sudah tercatat.')
          const others = await req.payload.count({
            collection: 'finance-transactions',
            where: { and: [{ corrects: { equals: target } }, { status: { not_equals: 'batal' } }, ...(prev ? [{ id: { not_equals: prev.id } }] : [])] },
            req,
          })
          if (others.totalDocs) fail('Transaksi itu sudah punya koreksi.')
        }

        if (!prev) {
          data.number = await nextNumber(req, dayKey(doc.date).slice(0, 4))
          if (!doc.period) {
            const { docs } = await req.payload.find({ collection: 'periods', where: { status: { equals: 'active' } }, limit: 1, depth: 0, req })
            data.period = docs[0]?.id ?? null
          }
        }

        const history = ((prev?.history ?? []) as HistoryRow[]).map(({ at, byId, by, changes }) => ({ at, byId, by, changes }))
        const changed = prev ? Object.keys(TRACKED).filter((k) => k in data && show(k, data[k]) !== show(k, prev[k])) : []
        if (doc.status === 'batal' && !doc.cancelReason?.trim()) fail('Isi alasan transaksi dibatalkan.')

        if (doc.status === 'tercatat') {
          if (doc.type !== 'pindah' && !doc.receipts?.length) fail('Belum ada bukti. Unggah nota atau kwitansinya dulu.')
          const { accounts, txs } = await loadLedger(req.payload, req)
          const after = [...txs, toLedgerTx({ ...doc, number: prev?.number })]
          const from = idOf(doc.account) as number
          const left = balanceOf(accounts, after, from)
          if (doc.type !== 'masuk' && left < 0) fail(`Saldo ${accounts.find((a) => a.id === from)?.name ?? 'kas'} tidak cukup: kurang ${rupiah(-left)}.`)
          data.recordedBy = req.user?.id
          data.recordedAt = new Date().toISOString()
        }

        const user = req.user as { id: number; name?: string | null; email?: string } | null
        if (!prev) data.createdBy = user?.id ?? null
        if (!prev || changed.length) {
          history.push({
            at: new Date().toISOString(),
            byId: user?.id ?? null,
            by: user?.name || user?.email || 'Sistem',
            changes: prev ? changed.map((k) => `${TRACKED[k]}: ${show(k, prev[k])} → ${show(k, data[k])}`).join('; ') : `Draf dibuat: ${show('amount', doc.amount)}`,
          })
        }
        data.history = history
        return data
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'select',
          label: 'Jenis',
          required: true,
          defaultValue: () => 'keluar',
          access: entry,
          options: [
            { label: 'Uang masuk', value: 'masuk' },
            { label: 'Uang keluar', value: 'keluar' },
            { label: 'Pindah kas', value: 'pindah' },
          ],
        },
        {
          name: 'date',
          type: 'date',
          label: 'Tanggal',
          required: true,
          index: true,
          defaultValue: () => new Date().toISOString(),
          access: entry,
          admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
        },
      ],
    },
    { name: 'description', type: 'text', label: 'Uraian', required: true, maxLength: 200, access: entry, admin: { description: 'Mis. "Cetak spanduk Dies Natalis".' } },
    {
      name: 'amount',
     
      type: 'number',
      label: 'Jumlah (Rp)',
      required: true,
      access: entry,
      validate: (v: unknown) => (Number.isSafeInteger(v) && (v as number) > 0 ? true : 'Isi angka bulat lebih dari 0, tanpa titik atau koma. Mis. 150000.'),
      admin: { components: { Cell: '/components/admin/Rupiah#RupiahCell', Field: '/components/admin/RupiahInput#RupiahField' } },
    },
    {
      type: 'row',
      fields: [
        { name: 'account', type: 'relationship', relationTo: 'cash-accounts', label: 'Kas', required: true, index: true, access: entry, admin: { allowCreate: false, description: 'Kas yang menerima atau mengeluarkan uang. Untuk pindah kas: kas asal.' } },
        {
          name: 'toAccount',
         
          type: 'relationship',
          relationTo: 'cash-accounts',
          label: 'Kas tujuan',
          access: entry,
          admin: { allowCreate: false, description: 'Wajib untuk pindah kas.', condition: (d) => d?.type === 'pindah' },
          validate: (v: unknown, { data }: { data: { type?: string } }) => (data?.type === 'pindah' && !v ? 'Pilih kas tujuan.' : true),
        },
        {
          name: 'source',
         
          type: 'select',
          label: 'Sumber dana',
          options: INCOME_SOURCES,
          access: entry,
          admin: { description: 'Wajib untuk uang masuk.', condition: (d) => d?.type === 'masuk' },
          validate: (v: unknown, { data }: { data: { type?: string } }) => (data?.type === 'masuk' && !INCOME_SOURCES.some((o) => o.value === v) ? 'Pilih sumber dana.' : true),
        },
        {
          name: 'expenseType',
         
          type: 'select',
          label: 'Jenis belanja',
          options: EXPENSE_TYPES,
          access: entry,
          admin: { description: 'Wajib untuk uang keluar.', condition: (d) => d?.type === 'keluar' },
          validate: (v: unknown, { data }: { data: { type?: string } }) => (data?.type === 'keluar' && !EXPENSE_TYPES.some((o) => o.value === v) ? 'Pilih jenis belanja.' : true),
        },
      ],
    },
    { name: 'party', type: 'text', label: 'Dari / kepada', maxLength: 120, access: entry, admin: { description: 'Nama toko, sponsor, atau penanggung jawab.', condition: (d) => d?.type !== 'pindah' } },
    { name: 'budget', type: 'relationship', relationTo: 'budgets', label: 'Pos anggaran', index: true, access: entry, admin: { allowCreate: false, allowEdit: false, description: 'Pagu kegiatan yang dipakai. Kosongkan bila di luar anggaran.' } },
    { name: 'edition', type: 'relationship', relationTo: 'editions', label: 'Kegiatan', index: true, access: entry, admin: { allowCreate: false, allowEdit: false, description: 'Kosongkan bila untuk kas umum himpunan. Dipakai untuk menyusun LPJ kegiatan.' } },
    {
      name: 'receipts',
     
      type: 'upload',
      relationTo: 'finance-files',
      hasMany: true,
      label: 'Bukti (nota, kwitansi, struk)',
      access: entry,
      filterOptions: { mimeType: { in: RECEIPT_MIME } },
      admin: { description: 'Foto atau PDF yang jelas terbaca. Wajib ada sebelum dicatat ke buku kas, kecuali untuk pindah kas.' },
    },
    { name: 'note', type: 'textarea', label: 'Keterangan', access: entry },
    {
      name: 'status',
      type: 'select',
      label: 'Status',
      required: true,
      defaultValue: 'draf',
      index: true,
      options: [
        { label: 'Draf', value: 'draf' },
        { label: 'Tercatat', value: 'tercatat' },
        { label: 'Dibatalkan', value: 'batal' },
      ],
      admin: { position: 'sidebar', readOnly: true, description: 'Simpan dulu. Setelah itu kamu bisa mencocokkan dengan nota dan mencatatnya ke buku kas.' },
    },
    { name: 'cancelReason', type: 'textarea', label: 'Alasan batal', maxLength: 500, access: entry, admin: { hidden: true } },
    { name: 'number', type: 'text', label: 'Nomor', unique: true, index: true, access: { create: never, update: never }, admin: { position: 'sidebar', readOnly: true, description: 'Terisi otomatis.' } },
    { name: 'corrects', type: 'relationship', relationTo: 'finance-transactions', label: 'Mengoreksi transaksi', index: true, access: entry, admin: { position: 'sidebar', readOnly: true, allowCreate: false, allowEdit: false, condition: (d) => Boolean(d?.corrects) } },
    { name: 'period', type: 'relationship', relationTo: 'periods', label: 'Periode', access: entry, admin: { position: 'sidebar', allowCreate: false, allowEdit: false, description: 'Kosong = periode aktif.' } },
    { name: 'createdBy', type: 'relationship', relationTo: 'users', label: 'Draf dibuat oleh', access: { create: never, update: never }, admin: { position: 'sidebar', readOnly: true, allowEdit: false } },
    { name: 'recordedBy', type: 'relationship', relationTo: 'users', label: 'Dicatat oleh', access: { create: never, update: never }, admin: { position: 'sidebar', readOnly: true, allowEdit: false, condition: (d) => Boolean(d?.recordedBy) } },
    { name: 'recordedAt', type: 'date', label: 'Waktu dicatat', access: { create: never, update: never }, admin: { position: 'sidebar', readOnly: true, condition: (d) => Boolean(d?.recordedAt) } },
    {
      name: 'history',
      type: 'array',
      label: 'Riwayat perubahan',
      labels: { singular: 'Perubahan', plural: 'Perubahan' },
      access: { create: never, update: never },
      admin: { readOnly: true, initCollapsed: true, condition: (d) => Boolean(d?.history?.length) },
      fields: [
        { name: 'at', type: 'date', label: 'Waktu', admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy, HH.mm' } } },
        { name: 'byId', type: 'number', admin: { hidden: true } },
        { name: 'by', type: 'text', label: 'Oleh' },
        { name: 'changes', type: 'textarea', label: 'Perubahan' },
      ],
    },
  ],
}
