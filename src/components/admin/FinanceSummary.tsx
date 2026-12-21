import { dayKey } from '@/lib/activity-core'
import { balanceOf, type LedgerAccount, type LedgerTx, ledgerForYear, rupiah } from '@/lib/finance'

type Props = { accounts: LedgerAccount[]; txs: LedgerTx[]; drafts: number; canCreate: boolean }

/** Di atas daftar Buku kas: saldo tiap kas, uang masuk dan keluar tahun ini, serta unduhan Excel per tahun. `txs` hanya yang tercatat. */
export function FinanceSummary({ accounts, txs, drafts, canCreate }: Props) {
  if (accounts.length === 0) {
    return (
      <div className="hm-panel hm-kas">
        <p className="hm-empty">Belum ada kas. Bendahara perlu membuat kas pertama beserta saldo awalnya sebelum mencatat transaksi.</p>
        {canCreate && (
          <a className="hm-btn" href="/admin/collections/cash-accounts/create">
            Buat kas pertama
          </a>
        )}
      </div>
    )
  }

  const thisYear = Number(dayKey(new Date()).slice(0, 4))
  const now = ledgerForYear(accounts, txs, thisYear)
  const years = [...new Set([thisYear, ...txs.map((t) => Number(t.day.slice(0, 4)))])].sort((a, b) => b - a)

  return (
    <section className="hm-panel hm-kas" aria-label="Ringkasan kas">
      <div className="hm-kas__total">
        <h2 className="hm-eyebrow">Saldo semua kas</h2>
        <p className="hm-kas__sum">{rupiah(balanceOf(accounts, txs))}</p>
        <p className="hm-kas__note">{drafts ? `${drafts} draf belum dihitung.` : 'Tidak ada draf yang tertinggal.'}</p>
      </div>
      <dl className="hm-kas__list">
        {accounts.map((a) => (
          <div key={a.id}>
            <dt>{a.name}</dt>
            <dd>{rupiah(balanceOf(accounts, txs, a.id))}</dd>
          </div>
        ))}
        <div className="is-flow">
          <dt>Masuk {thisYear}</dt>
          <dd>{rupiah(now.income)}</dd>
        </div>
        <div>
          <dt>Keluar {thisYear}</dt>
          <dd>{rupiah(now.expense)}</dd>
        </div>
      </dl>
      <p className="hm-kas__files">
        <span>Unduh Excel</span>
        {years.map((y) => (
          <a key={y} href={`/api/finance-transactions/buku-kas?tahun=${y}`} download aria-label={`Unduh Excel buku kas ${y}`}>
            {y}
          </a>
        ))}
      </p>
    </section>
  )
}
