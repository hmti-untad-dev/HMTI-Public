import { APIError, type CollectionConfig, type PayloadRequest } from 'payload'
import { hasRole, holdsRole, isStaff } from '../access'
import { dayKey } from '../lib/activity-core'
import { loadReport } from '../lib/finance-data'
import { quarterEnd, quarterStart, reportTitle, sameReport } from '../lib/finance-report'
import type { FinanceReport } from '../payload-types'

const fail = (message: string): never => {
  throw new APIError(message, 400, null, true)
}

/** Pengguna ini membuat atau mencatat transaksi pada triwulan laporan, jadi tidak boleh memeriksanya sendiri. */
async function recordedHere(req: PayloadRequest, r: Pick<FinanceReport, 'year' | 'quarter'>) {
  const { totalDocs } = await req.payload.count({
    collection: 'finance-transactions',
    where: {
      and: [
        { status: { equals: 'tercatat' } },
        { date: { greater_than_equal: `${quarterStart(r.year, Number(r.quarter))}T00:00:00.000+08:00` } },
        { date: { less_than_equal: `${quarterEnd(r.year, Number(r.quarter))}T23:59:59.999+08:00` } },
        { or: [{ createdBy: { equals: req.user!.id } }, { recordedBy: { equals: req.user!.id } }] },
      ],
    },
    req,
  })
  return totalDocs > 0
}

/** POST /api/finance-reports/:id/aksi. Satu-satunya cara mengubah laporan setelah dibuat. */
async function actionHandler(req: PayloadRequest): Promise<Response> {
  const no = (message: string, status = 400) => Response.json({ errors: [{ message }] }, { status })
  const body = (await req.json?.().catch(() => null)) as { aksi?: string } | null
  const id = Number(req.routeParams?.id)
  const action = body?.aksi
  const treasurer = holdsRole(req.user, 'bendahara')
  const supervisor = Boolean((req.user as { roles?: string[] } | null)?.roles?.includes('pengawas'))
  if (!(action === 'periksa' ? supervisor : treasurer)) return no('Tidak diizinkan.', 403)
  const report = await req.payload.findByID({ collection: 'finance-reports', id, depth: 0, disableErrors: true, req })
  if (!report) return no('Laporan tidak ditemukan.', 404)
  const live = await loadReport(req.payload, report.year, Number(report.quarter), req)
  const stale = !sameReport(report.data, live)
  const now = new Date().toISOString()

  let data: Partial<FinanceReport>
  if (action === 'hitung') {
    if (report.status === 'terbit') return no('Tarik dulu laporannya sebelum dihitung ulang.')
    data = { data: live as unknown as FinanceReport['data'], checkedAt: null, checkedBy: null }
  } else if (action === 'periksa') {
    if (stale) return no('Angka di Buku kas sudah berubah. Minta Bendahara menghitung ulang laporan ini.')
    if (await recordedHere(req, report)) return no('Kamu ikut mencatat transaksi di laporan ini, jadi pemeriksaannya harus oleh BPO lain.')
    data = { checkedAt: now, checkedBy: req.user!.id as number }
  } else if (action === 'terbit') {
    if (stale) return no('Angka di Buku kas sudah berubah. Hitung ulang dulu sebelum diterbitkan.')
    data = { status: 'terbit', publishedAt: now }
  } else if (action === 'tarik') data = { status: 'draf', publishedAt: null }
  else return no('Tindakan tidak dikenal.')

  const doc = await req.payload.update({ collection: 'finance-reports', id, data, depth: 0, req })
  return Response.json({ doc: { id: doc.id } })
}

/**
 * Laporan ringkas tiap 3 bulan. Angkanya dibekukan saat dibuat, jadi laporan yang sudah terbit tidak berubah diam-diam.
 * BPO menandai sudah diperiksa, dan Bendahara menerbitkannya ke /tentang/keuangan. Pemeriksaan tidak menahan penerbitan,
 * tetapi statusnya selalu ditulis di halaman publik.
 */
export const FinanceReports: CollectionConfig = {
  slug: 'finance-reports',
  typescript: { interface: 'FinanceReport' },
  labels: { singular: 'Laporan', plural: 'Laporan 3 bulanan' },
  disableDuplicate: true,
  disableBulkEdit: true,
  admin: {
    group: 'Keuangan',
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'checkedAt', 'publishedAt'],
    components: { views: { edit: { default: { Component: '/components/admin/FinanceReportView#FinanceReportView' } } } },
  },
  defaultSort: ['-year', '-quarter'],
  access: { read: isStaff, create: hasRole('bendahara'), update: () => false, delete: () => false },
  endpoints: [{ path: '/:id/aksi', method: 'post', handler: actionHandler }],
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== 'create' || !data) return data
        const year = Number(data.year)
        const quarter = Number(data.quarter)
        if (!Number.isInteger(year) || year < 2000 || year > 2100 || ![1, 2, 3, 4].includes(quarter)) return fail('Pilih tahun dan triwulannya.')
        if (quarterEnd(year, quarter) >= dayKey(new Date())) fail('Triwulan ini belum selesai, jadi laporannya belum bisa dibuat.')
        const same = await req.payload.count({ collection: 'finance-reports', where: { and: [{ year: { equals: year } }, { quarter: { equals: String(quarter) } }] }, req })
        if (same.totalDocs) fail('Laporan untuk triwulan ini sudah ada.')
        return { year, quarter: String(quarter), title: reportTitle(year, quarter), status: 'draf', data: await loadReport(req.payload, year, quarter, req), checkedAt: null, checkedBy: null, publishedAt: null }
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', label: 'Laporan', required: true },
    { name: 'year', type: 'number', label: 'Tahun', required: true, index: true },
    { name: 'quarter', type: 'select', label: 'Triwulan', required: true, options: ['1', '2', '3', '4'] },
    {
      name: 'status',
      type: 'select',
      label: 'Status',
      required: true,
      defaultValue: 'draf',
      index: true,
      options: [
        { label: 'Draf', value: 'draf' },
        { label: 'Terbit', value: 'terbit' },
      ],
    },
    { name: 'data', type: 'json', label: 'Angka laporan', admin: { disableListColumn: true, disableListFilter: true } },
    { name: 'checkedAt', type: 'date', label: 'Diperiksa BPO', admin: { date: { displayFormat: 'd MMM yyyy' } } },
    { name: 'checkedBy', type: 'relationship', relationTo: 'users', label: 'Diperiksa oleh' },
    { name: 'publishedAt', type: 'date', label: 'Diterbitkan', admin: { date: { displayFormat: 'd MMM yyyy' } } },
  ],
}
