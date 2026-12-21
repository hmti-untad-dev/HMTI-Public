import { SetStepNav } from '@payloadcms/ui'
import type { Payload, TypedUser } from 'payload'

import { FINANCE_ROLES, holdsRole } from '@/access'
import { dayKey } from '@/lib/activity-core'
import { rupiah } from '@/lib/finance'
import { toLedgerTx } from '@/lib/finance-data'
import { groupByMonth, inTab, lacksReceipt, type ListItem, type ListTab, matches } from '@/lib/finance-list'
import { EXPENSE_TYPES, INCOME_SOURCES } from '@/lib/finance-options'

import { FinanceSummary } from './FinanceSummary'

const BASE = '/admin/collections/finance-transactions'
const TABS: { value: ListTab; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'draf', label: 'Draf' },
  { value: 'tanpa-bukti', label: 'Tanpa bukti' },
]
const LABEL = new Map<string, string>([...INCOME_SOURCES, ...EXPENSE_TYPES].map((o) => [o.value, o.label]))
// Kunci bulan dan hari sudah menurut WITA, jadi diformat sebagai UTC supaya tidak bergeser lagi.
const monthFmt = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const dayFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })

type Props = {
  Description?: React.ReactNode
  payload: Payload
  searchParams?: Record<string, string | string[] | undefined>
  user?: TypedUser
}

/** Daftar Buku kas: ringkasan saldo, tab, pencarian, lalu transaksi per bulan. Menggantikan tabel bawaan Payload. */
export async function FinanceListView({ Description, payload, searchParams, user }: Props) {
  if (!holdsRole(user, ...FINANCE_ROLES)) return null
  const access = { user, overrideAccess: false } as const
  const { docs: accounts } = await payload.find({ collection: 'cash-accounts', sort: 'id', pagination: false, depth: 0, ...access })
  const { docs } = await payload.find({
    collection: 'finance-transactions',
    pagination: false,
    depth: 1,
    select: { number: true, date: true, type: true, amount: true, account: true, toAccount: true, description: true, source: true, expenseType: true, budget: true, edition: true, party: true, receipts: true, note: true, status: true },
    ...access,
  })
  const all: ListItem[] = docs.map((d) => ({ ...toLedgerTx(d), id: d.id, status: d.status, budgetName: d.budget && typeof d.budget === 'object' ? d.budget.name : null }))
  const recorded = all.filter((t) => t.status === 'tercatat')
  const names = new Map(accounts.map((a) => [a.id, a.name]))

  const param = (key: string) => (typeof searchParams?.[key] === 'string' ? (searchParams[key] as string).trim() : '')
  const tab = TABS.find((t) => t.value === param('tampil'))?.value ?? 'semua'
  const query = param('cari').slice(0, 100)
  const thisYear = dayKey(new Date()).slice(0, 4)
  const years = [...new Set([thisYear, ...all.map((t) => t.day.slice(0, 4))])].sort().reverse()
  const year = years.includes(param('tahun')) ? param('tahun') : thisYear
  // Draf yang tertinggal dan hasil pencarian bisa berasal dari tahun mana pun.
  const pos = all.find((t) => t.budget && String(t.budget) === param('pos'))
  const byYear = tab === 'semua' && !query && !pos
  const shown = all.filter((t) => inTab(t, tab) && (!pos || t.budget === pos.budget) && (!query || matches(t, query)) && (!byYear || t.day.startsWith(year)))
  const groups = groupByMonth(shown, accounts, recorded)
  const counts: Record<ListTab, number | null> = { semua: null, draf: all.filter((t) => t.status === 'draf').length, 'tanpa-bukti': all.filter(lacksReceipt).length }

  const link = (next: { tampil?: string; cari?: string; tahun?: string }) => {
    const q = new URLSearchParams()
    if (next.tampil && next.tampil !== 'semua') q.set('tampil', next.tampil)
    if (next.cari) q.set('cari', next.cari)
    if (next.tahun && next.tahun !== thisYear) q.set('tahun', next.tahun)
    return q.size ? `${BASE}?${q}` : BASE
  }
  const canRecord = holdsRole(user, 'bendahara') && accounts.length > 0

  return (
    <div className="hm-buku">
      <SetStepNav nav={[{ label: 'Buku kas' }]} />
      <header className="hm-buku__head">
        <div>
          <h1>Buku kas</h1>
          {Description}
        </div>
        {canRecord && (
          <a className="hm-btn" href={`${BASE}/create`}>
            Catat transaksi
          </a>
        )}
      </header>

      <FinanceSummary accounts={accounts} txs={recorded} drafts={counts.draf ?? 0} canCreate={holdsRole(user, 'bendahara')} />

      {all.length > 0 && (
        <div className="hm-buku__tools">
          <nav className="hm-buku__tabs" aria-label="Saring transaksi">
            {TABS.map((t) => (
              <a key={t.value} href={link({ tampil: t.value, cari: query, tahun: year })} aria-current={t.value === tab ? 'page' : undefined}>
                {t.label}
                {counts[t.value] ? <span className="hm-buku__count">{counts[t.value]}</span> : null}
              </a>
            ))}
          </nav>
          <form className="hm-buku__search" role="search" action={BASE}>
            {tab !== 'semua' && <input type="hidden" name="tampil" value={tab} />}
            <input key={query} type="search" name="cari" defaultValue={query} maxLength={100} placeholder="Cari uraian, nama, nomor, jumlah" aria-label="Cari transaksi" />
            <button type="submit" className="hm-btn hm-btn--ghost">
              Cari
            </button>
          </form>
        </div>
      )}

      {byYear && years.length > 1 && (
        <nav className="hm-buku__years" aria-label="Pilih tahun">
          {years.map((y) => (
            <a key={y} href={link({ tahun: y })} aria-current={y === year ? 'page' : undefined}>
              {y}
            </a>
          ))}
        </nav>
      )}

      {pos && (
        <p className="hm-buku__found">
          Transaksi dari pos {pos.budgetName}. <a href={link({ tampil: tab, cari: query })}>Tampilkan semua</a>
        </p>
      )}

      {query && (
        <p className="hm-buku__found">
          {shown.length ? `${shown.length} transaksi cocok dengan “${query}”.` : `Tidak ada transaksi yang cocok dengan “${query}”.`} <a href={link({ tampil: tab })}>Hapus pencarian</a>
        </p>
      )}

      {groups.length > 0 && (
        <div className="hm-baris hm-baris--kepala" aria-hidden="true">
          <span>Tanggal</span>
          <span>Uraian</span>
          <span className="hm-baris__meta">
            <span>Kategori</span>
            <span>Kas</span>
          </span>
          <span>Status</span>
          <span className="hm-baris__amount">Jumlah</span>
        </div>
      )}

      {groups.map((g) => (
        <section key={g.month} className="hm-bulan" aria-labelledby={`bulan-${g.month}`}>
          <header className="hm-bulan__head">
            <h2 id={`bulan-${g.month}`}>{monthFmt.format(new Date(`${g.month}-01`))}</h2>
            {byYear && (
              <dl>
                <div>
                  <dt>Masuk</dt>
                  <dd>{rupiah(g.income)}</dd>
                </div>
                <div>
                  <dt>Keluar</dt>
                  <dd>{rupiah(g.expense)}</dd>
                </div>
                <div>
                  <dt>Saldo akhir</dt>
                  <dd>{rupiah(g.closing)}</dd>
                </div>
              </dl>
            )}
          </header>
          <ul>
            {g.items.map((t) => (
              <li key={t.id}>
                <Row tx={t} names={names} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {!groups.length && !query && accounts.length > 0 && (
        <p className="hm-empty">
          {tab === 'draf' ? 'Tidak ada draf. Semua transaksi sudah dicatat.' : tab === 'tanpa-bukti' ? 'Semua draf sudah punya bukti.' : all.length ? `Belum ada transaksi di tahun ${year}.` : 'Belum ada transaksi.'}
        </p>
      )}
    </div>
  )
}

function Row({ tx, names }: { tx: ListItem; names: Map<number, string> }) {
  const account = names.get(tx.account) ?? 'Kas'
  const detail = [tx.party, tx.budgetName ?? tx.activity].filter(Boolean).join(', ')
  return (
    <a className={`hm-baris hm-baris--${tx.status}`} href={`${BASE}/${tx.id}`}>
      <time dateTime={tx.day}>{dayFmt.format(new Date(tx.day))}</time>
      <span className="hm-baris__main">
        <span className="hm-baris__title">{tx.description}</span>
        {detail && <span className="hm-baris__detail">{detail}</span>}
      </span>
      <span className="hm-baris__meta">
        <span>{tx.type === 'pindah' ? 'Pindah kas' : (LABEL.get(tx.category ?? '') ?? 'Lainnya')}</span>
        <span>{tx.type === 'pindah' ? `${account} ke ${names.get(tx.toAccount ?? 0) ?? 'kas lain'}` : account}</span>
      </span>
      <span className="hm-baris__flags">
        {tx.status === 'tercatat' ? <span className="hm-baris__ok">Tercatat</span> : <span className={`hm-status hm-status--${tx.status}`}>{tx.status === 'draf' ? 'Draf' : 'Dibatalkan'}</span>}
        {lacksReceipt(tx) && <span>Belum ada bukti</span>}
      </span>
      <span className="hm-baris__amount">
        {tx.type === 'masuk' ? '+' : tx.type === 'keluar' ? '−' : ''}
        {rupiah(tx.amount)}
      </span>
    </a>
  )
}
