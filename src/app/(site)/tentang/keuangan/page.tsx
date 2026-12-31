import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { getFinanceReports } from '@/lib/data'
import { rupiah } from '@/lib/finance'
import { type ReportRow, reportTitle } from '@/lib/finance-report'
import { formatDate } from '@/lib/format'

export const metadata: Metadata = { title: 'Laporan keuangan', description: 'Laporan keuangan HMTI UNTAD setiap tiga bulan: saldo, uang masuk dan keluar, serta pemakaian anggaran tiap departemen.', alternates: { canonical: '/tentang/keuangan' } }

/** Hanya laporan yang sudah diterbitkan Bendahara. Halaman dan menunya baru ada setelah laporan pertama terbit. */
export default async function FinancePage() {
  const reports = await getFinanceReports()
  if (!reports.length) notFound()

  return (
    <>
      <PageHeader dither="punggung" title="Laporan keuangan">
        <p>Uang himpunan yang masuk, keluar, dan tersisa, dilaporkan setiap tiga bulan oleh Bendahara Umum.</p>
      </PageHeader>
      <Container className="divide-y divide-line">
        {reports.map((r) => {
          const d = r.data
          return (
            <article key={r.id} aria-labelledby={`laporan-${r.id}`} className="py-12">
              <h2 id={`laporan-${r.id}`} className="font-display text-3xl font-bold tracking-tight">
                {reportTitle(r.year, r.quarter)}
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                Terbit {formatDate(r.publishedAt)}. {r.checkedAt ? `Sudah diperiksa Badan Pengawas Organisasi pada ${formatDate(r.checkedAt)}.` : 'Belum diperiksa Badan Pengawas Organisasi.'}
              </p>

              <dl className="mt-8 grid grid-cols-1 gap-x-8 gap-y-5 min-[420px]:grid-cols-2 lg:grid-cols-4">
                <Total label="Saldo awal" value={d.opening} />
                <Total label="Uang masuk" value={d.income} />
                <Total label="Uang keluar" value={d.expense} />
                <Total label="Saldo akhir" value={d.closing} strong />
              </dl>

              <div className="mt-10 grid gap-10 md:grid-cols-2">
                <Breakdown title="Sumber uang masuk" rows={d.sources} empty="Tidak ada uang masuk." />
                <Breakdown title="Penggunaan uang keluar" rows={d.expenses} empty="Tidak ada uang keluar." />
              </div>

              {d.budget && (
                <section className="mt-10">
                  <h3 className="font-display text-lg font-bold">Anggaran tiap departemen</h3>
                  <p className="mt-1 text-sm text-ink-muted">Dana yang sudah dipakai sejak awal tahun sampai akhir triwulan ini.</p>
                  <ul className="mt-4 grid gap-x-10 gap-y-5 md:grid-cols-2">
                    {d.budget.departments.map((b) => (
                      <li key={b.name}>
                        <p className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
                          <span className="font-medium">{b.name}</span>
                          <span className="tabular-nums text-ink-muted">{b.amount === null ? `${rupiah(b.used)}, sesuai kebutuhan` : `${rupiah(b.used)} dari ${rupiah(b.amount)}`}</span>
                        </p>
                        {b.amount !== null && (
                          <div className="mt-2 h-2 bg-inactive/40" aria-hidden="true">
                            <div className={`h-full ${b.used > b.amount ? 'bg-danger' : 'bg-brand'}`} style={{ width: `${Math.min(100, Math.max(0, (b.used / b.amount) * 100))}%` }} />
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </article>
          )
        })}
      </Container>
    </>
  )
}

function Total({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className="border-t border-line pt-3">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className={`mt-1 font-display text-2xl font-bold tabular-nums ${strong ? 'text-link' : ''}`}>{rupiah(value)}</dd>
    </div>
  )
}

function Breakdown({ title, rows, empty }: { title: string; rows: ReportRow[]; empty: string }) {
  return (
    <section>
      <h3 className="font-display text-lg font-bold">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">{empty}</p>
      ) : (
        <dl className="mt-3 divide-y divide-line">
          {rows.map((r) => (
            <div key={r.label} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
              <dt>{r.label}</dt>
              <dd className="font-medium tabular-nums">{rupiah(r.value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
