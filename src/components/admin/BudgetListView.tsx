import { SetStepNav } from '@payloadcms/ui'
import type { Payload, TypedUser } from 'payload'

import { FINANCE_ROLES, holdsRole } from '@/access'
import { byDepartment, type BudgetRow, totalOf, withUse } from '@/lib/budget'
import { rupiah } from '@/lib/finance'
import { loadBudgets, loadLedger } from '@/lib/finance-data'

const BASE = '/admin/collections/budgets'
const CATAT = '/admin/collections/finance-transactions/create'

type Props = { Description?: React.ReactNode; payload: Payload; searchParams?: Record<string, string | string[] | undefined>; user?: TypedUser }

/** Anggaran satu periode: pagu, dana yang sudah diambil, dan sisanya, per departemen. */
export async function BudgetListView({ Description, payload, searchParams, user }: Props) {
  if (!user) return null
  // Transaksinya sendiri (nama penerima dan bukti) tetap hanya untuk peran keuangan.
  const canTrace = holdsRole(user, ...FINANCE_ROLES)
  const { docs: periods } = await payload.find({ collection: 'periods', sort: '-year', pagination: false, depth: 0, select: { year: true, status: true }, user, overrideAccess: false })
  const { docs: filled } = await payload.find({ collection: 'budgets', pagination: false, depth: 0, select: { period: true }, user, overrideAccess: false })
  const active = periods.find((p) => p.status === 'active')
  const options = periods.filter((p) => p.id === active?.id || filled.some((b) => b.period === p.id))
  const period = options.find((p) => String(p.year) === searchParams?.periode) ?? active ?? options[0]
  const { txs } = await loadLedger(payload)
  const rows = withUse(period ? await loadBudgets(payload, period.id) : [], txs)
  const groups = byDepartment(rows)
  const total = totalOf(rows)
  const canEdit = holdsRole(user, 'bendahara')

  return (
    <div className={`hm-buku hm-pagu${canEdit ? ' can-edit' : ''}`}>
      <SetStepNav nav={[{ label: 'Anggaran' }]} />
      <header className="hm-buku__head">
        <div>
          <h1>Anggaran {period?.year}</h1>
          {Description}
        </div>
        {canEdit && (
          <a className="hm-btn" href={`${BASE}/create`}>
            Tambah pos
          </a>
        )}
      </header>

      {options.length > 1 && (
        <nav className="hm-buku__years" aria-label="Pilih periode">
          {options.map((p) => (
            <a key={p.id} href={p.id === active?.id ? BASE : `${BASE}?periode=${p.year}`} aria-current={p.id === period?.id ? 'page' : undefined}>
              {p.year}
            </a>
          ))}
        </nav>
      )}

      {rows.length === 0 ? (
        <p className="hm-empty">Belum ada pagu untuk periode ini.</p>
      ) : (
        <>
          <dl className="hm-pagu__total">
            <div>
              <dt>Total pagu</dt>
              <dd>{rupiah(total.amount)}</dd>
            </div>
            <div>
              <dt>Sudah diambil</dt>
              <dd>{rupiah(total.used)}</dd>
            </div>
            <div>
              <dt>Sisa pagu</dt>
              <dd>{rupiah(total.amount - total.used)}</dd>
            </div>
          </dl>
          <div className="hm-pagu__row hm-pagu__row--kepala" aria-hidden="true">
            <span>Kegiatan atau pos</span>
            <span>Pagu</span>
            <span>Sudah diambil</span>
            <span>Sisa</span>
            {canEdit && <span />}
          </div>
          {groups.map((g) => (
            <section key={g.department} className="hm-pagu__dept">
              <div className="hm-pagu__row hm-pagu__row--dept">
                <h2>{g.department}</h2>
                {!g.flexible && <Amounts amount={g.amount} used={g.used} />}
              </div>
              <ul>
                {g.rows.map((r) => (
                  <li key={r.id} className="hm-pagu__row">
                    <span className="hm-pagu__name">
                      <a href={`${BASE}/${r.id}`}>{r.name}</a>
                      {r.left !== null && r.left < 0 && <em>Lewat pagu {rupiah(-r.left)}</em>}
                    </span>
                    <Amounts amount={r.amount} used={r.used} row={r} trace={canTrace} />
                    {canEdit && (
                      <span className="hm-pagu__acts">
                        {(r.left === null || r.left > 0) && (
                          <a href={`${CATAT}?ambil=${r.id}`} aria-label={`Catat dana diambil untuk ${r.name}`}>
                            Catat diambil
                          </a>
                        )}
                        {r.used > 0 && (
                          <a href={`${CATAT}?sisa=${r.id}`} aria-label={`Catat sisa dana ${r.name}`}>
                            Catat sisa
                          </a>
                        )}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  )
}

function Amounts({ amount, used, row, trace }: { amount: number | null; used: number; row?: BudgetRow; trace?: boolean }) {
  return (
    <>
      <span className="hm-pagu__n" data-label="Pagu">
        {amount === null ? 'Fleksibel' : rupiah(amount)}
      </span>
      <span className="hm-pagu__n" data-label="Sudah diambil">
        {row && used && trace ? <a href={`/admin/collections/finance-transactions?pos=${row.id}`}>{rupiah(used)}</a> : row && !used ? 'Belum diambil' : rupiah(used)}
      </span>
      <span className="hm-pagu__n" data-label="Sisa">
        {amount === null ? '-' : rupiah(amount - used)}
      </span>
    </>
  )
}
