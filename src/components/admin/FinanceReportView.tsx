import { SetStepNav } from '@payloadcms/ui'
import type { Payload, TypedUser } from 'payload'

import { holdsRole } from '@/access'
import { dayKey } from '@/lib/activity-core'
import { rupiah } from '@/lib/finance'
import { loadReport } from '@/lib/finance-data'
import { lastQuarter, quarterEnd, quarterStart, type ReportData, type ReportRow, reportTitle, sameReport } from '@/lib/finance-report'
import { formatDate } from '@/lib/format'
import type { FinanceReport } from '@/payload-types'

import { FinanceReportActions, FinanceReportCreate } from './FinanceReportActions'

type ServerProps = { doc?: FinanceReport | null; payload: Payload; user?: TypedUser }

/** Laporan 3 bulanan: angka yang akan dibaca publik, status pemeriksaan BPO, dan tombol sesuai peran. */
export async function FinanceReportView({ doc, payload, user }: ServerProps) {
  const treasurer = holdsRole(user, 'bendahara')
  const crumb = { label: 'Laporan 3 bulanan', url: '/admin/collections/finance-reports' }
  if (!doc?.id) {
    const last = lastQuarter(dayKey(new Date()))
    const { docs } = await payload.find({ collection: 'finance-reports', pagination: false, depth: 0, select: { year: true, quarter: true }, user, overrideAccess: false })
    const options = Array.from({ length: 8 }, (_, i) => {
      const n = last.year * 4 + last.quarter - 1 - i
      return { year: Math.floor(n / 4), quarter: (n % 4) + 1 }
    }).filter((o) => !docs.some((d) => d.year === o.year && Number(d.quarter) === o.quarter))
    return (
      <div className="hm-lapor">
        <SetStepNav nav={[crumb, { label: 'Buat laporan' }]} />
        <FinanceReportCreate options={options.map((o) => ({ ...o, label: reportTitle(o.year, o.quarter) }))} />
      </div>
    )
  }

  const report = await payload.findByID({ collection: 'finance-reports', id: doc.id, depth: 1, user, overrideAccess: false })
  const quarter = Number(report.quarter)
  const data = report.data as unknown as ReportData
  const stale = !sameReport(data, await loadReport(payload, report.year, quarter))
  const drafts = await payload.count({
    collection: 'finance-transactions',
    where: { and: [{ status: { equals: 'draf' } }, { date: { greater_than_equal: `${quarterStart(report.year, quarter)}T00:00:00.000+08:00` } }, { date: { less_than_equal: `${quarterEnd(report.year, quarter)}T23:59:59.999+08:00` } }] },
  })
  const checker = report.checkedBy && typeof report.checkedBy === 'object' ? report.checkedBy.name || report.checkedBy.email : null
  const published = report.status === 'terbit'

  return (
    <div className="hm-lapor">
      <SetStepNav nav={[crumb, { label: reportTitle(report.year, quarter) }]} />
      <p className="hm-lapor__status">
        <span className={`hm-status hm-status--${published ? 'tercatat' : 'draf'}`}>{published ? 'Terbit' : 'Draf'}</span>
        <span>{report.checkedAt ? `Diperiksa ${checker ?? 'BPO'}, ${formatDate(report.checkedAt)}` : 'Belum diperiksa BPO'}</span>
        {published && (
          <a href="/tentang/keuangan" target="_blank" rel="noreferrer">
            Lihat di situs
          </a>
        )}
      </p>
      {stale && <p className="hm-aksi__blocked">Angka di Buku kas berubah sejak laporan ini dibuat. {published ? 'Tarik laporan, hitung ulang, lalu terbitkan lagi.' : 'Hitung ulang supaya laporannya sesuai.'}</p>}
      {drafts.totalDocs > 0 && <p className="hm-aksi__blocked">Ada {drafts.totalDocs} draf pada triwulan ini yang belum dicatat, jadi belum ikut dihitung.</p>}

      <dl className="hm-lapor__sum">
        {(
          [
            ['Saldo awal', data.opening],
            ['Masuk', data.income],
            ['Keluar', data.expense],
            ['Saldo akhir', data.closing],
          ] as const
        ).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{rupiah(value)}</dd>
          </div>
        ))}
      </dl>

      <div className="hm-lapor__cols">
        <Rows title="Sumber pemasukan" rows={data.sources} empty="Tidak ada pemasukan." />
        <Rows title="Jenis belanja" rows={data.expenses} empty="Tidak ada pengeluaran." />
        {data.budget && (
          <section>
            <h2>Pagu yang terpakai sampai akhir triwulan</h2>
            <dl>
              {data.budget.departments.map((d) => (
                <div key={d.name}>
                  <dt>{d.name}</dt>
                  <dd>{d.amount === null ? `${rupiah(d.used)} (fleksibel)` : `${rupiah(d.used)} dari ${rupiah(d.amount)}`}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>

      <FinanceReportActions
        id={report.id}
        published={published}
        stale={stale}
        canCheck={!report.checkedAt && !stale && Boolean((user as { roles?: string[] } | undefined)?.roles?.includes('pengawas'))}
        treasurer={treasurer}
        checked={Boolean(report.checkedAt)}
      />
    </div>
  )
}

function Rows({ title, rows, empty }: { title: string; rows: ReportRow[]; empty: string }) {
  return (
    <section>
      <h2>{title}</h2>
      {rows.length === 0 ? (
        <p className="hm-dim">{empty}</p>
      ) : (
        <dl>
          {rows.map((r) => (
            <div key={r.label}>
              <dt>{r.label}</dt>
              <dd>{rupiah(r.value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
