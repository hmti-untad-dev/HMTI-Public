import { SetStepNav } from '@payloadcms/ui'
import type { Payload, TypedUser } from 'payload'

import { holdsRole } from '@/access'
import { dayKey } from '@/lib/activity-core'
import { usedOf, withUse } from '@/lib/budget'
import { balanceOf, rupiah } from '@/lib/finance'
import { loadBudgets, loadLedger, reversalOf, toFormValues, toLedgerTx } from '@/lib/finance-data'
import { EMPTY_FORM, type FormValues } from '@/lib/finance-form'
import { EXPENSE_TYPES, INCOME_SOURCES } from '@/lib/finance-options'
import { formatDate } from '@/lib/format'
import type { Budget, CashAccount, Edition, FinanceFile, FinanceTransaction, User } from '@/payload-types'

import { FinanceDraftActions } from './FinanceDraftActions'
import { FinanceForm } from './FinanceForm'

type ServerProps = { doc?: FinanceTransaction | null; payload: Payload; searchParams?: Record<string, string | string[] | undefined>; user?: TypedUser }

const STATUS: Record<FinanceTransaction['status'], string> = {
  draf: 'Draf',
  tercatat: 'Tercatat',
  batal: 'Dibatalkan',
}
const TYPE: Record<FinanceTransaction['type'], string> = { masuk: 'Uang masuk', keluar: 'Uang keluar', pindah: 'Pindah kas' }

const obj = <T,>(v: T | number | null | undefined) => (v && typeof v === 'object' ? (v as T) : null)
const person = (v: FinanceTransaction['createdBy']) => {
  const u = obj<User>(v)
  return u ? u.name || u.email : 'Akun sudah dihapus'
}
const timeFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' })
const when = (iso?: string | null) => (iso ? timeFmt.format(new Date(iso)) : '')

/** Riwayat menyimpan id; di layar ditampilkan nama kas dan label status yang bisa dibaca. */
function readable(changes: string, accounts: Map<number, string>) {
  return changes
    .replace(/: - → /g, ': kosong → ')
    .replace(/(Kas(?: tujuan)?): (#\d+|-) → (#\d+|-)/g, (_, label, a, b) => {
      const name = (v: string) => (v === '-' ? 'kosong' : (accounts.get(Number(v.slice(1))) ?? v))
      return `${label}: ${name(a)} → ${name(b)}`
    })
    .replace(/(Pos anggaran|Kegiatan|Periode|Bukti): (?:#\d+ ?|-)+ → (?:#\d+ ?|-)+/g, '$1 diganti')
    .replace(/Status: (\w+) → (\w+)/g, (_, a, b) => `Status: ${STATUS[a as keyof typeof STATUS] ?? a} → ${STATUS[b as keyof typeof STATUS] ?? b}`)
}

/**
 * Halaman satu transaksi: nota di samping angkanya. Untuk draf, Bendahara juga mendapat tombol Catat ke buku kas, Ubah
 * (membuka formulir lewat ?ubah=1), dan Batalkan. Ini hanya tampilan: siapa yang boleh melakukan apa tetap ditentukan
 * di koleksi FinanceTransactions.
 */
export async function FinanceTransactionView({ doc, payload, searchParams, user }: ServerProps) {
  const draft = doc?.status === 'draf' && holdsRole(user, 'bendahara')
  if (!doc?.id || (draft && searchParams?.ubah)) return <FormPage doc={doc} payload={payload} searchParams={searchParams} user={user} />

  const access = { user, overrideAccess: false } as const
  const tx = await payload.findByID({ collection: 'finance-transactions', id: doc.id, depth: 1, ...access })
  const { accounts, txs } = await loadLedger(payload)
  const names = new Map(accounts.map((a) => [a.id, a.name]))

  const account = obj<CashAccount>(tx.account)
  const toAccount = obj<CashAccount>(tx.toAccount)
  const files = (tx.receipts ?? []).map((f) => obj<FinanceFile>(f)).filter((f) => f !== null)
  const category =
    tx.type === 'masuk' ? INCOME_SOURCES.find((o) => o.value === tx.source)?.label : EXPENSE_TYPES.find((o) => o.value === tx.expenseType)?.label

  const impact = draft
    ? [account, toAccount].flatMap((a) => {
        if (!a) return []
        return [{ name: a.name, before: balanceOf(accounts, txs, a.id), after: balanceOf(accounts, [...txs, toLedgerTx(tx)], a.id) }]
      })
    : []
  const short = tx.type !== 'masuk' && impact[0] ? Math.max(0, -impact[0].after) : 0
  const blocked =
    tx.type !== 'pindah' && files.length === 0
      ? 'Belum ada bukti. Tekan Ubah untuk mengunggah nota atau kwitansinya.'
      : short
        ? `Saldo ${account?.name} kurang ${rupiah(short)}. Transaksi ini belum bisa dicatat.`
        : null

  const budget = obj<Budget>(tx.budget)
  const cap = budget && !budget.flexible ? (budget.amount ?? 0) : null
  const pagu = draft && budget && cap !== null ? { before: cap - usedOf(txs, budget.id), after: cap - usedOf([...txs, toLedgerTx(tx)], budget.id) } : null

  const queue = draft
    ? await payload.find({ collection: 'finance-transactions', where: { and: [{ status: { equals: 'draf' } }, { id: { not_equals: tx.id } }] }, sort: 'date', limit: 1, depth: 0, ...access })
    : null
  const next = queue?.docs[0]

  const corrected = obj<FinanceTransaction>(tx.corrects)
  const { docs: corrections } = await payload.find({
    collection: 'finance-transactions',
    where: { and: [{ corrects: { equals: tx.id } }, { status: { not_equals: 'batal' } }] },
    limit: 1,
    depth: 0,
    ...access,
  })
  const correction = corrections[0]
  const href = (id: number) => `/admin/collections/finance-transactions/${id}`

  return (
    <div className="hm-periksa">
      <SetStepNav nav={[{ label: 'Buku kas', url: '/admin/collections/finance-transactions' }, { label: tx.number ?? 'Transaksi' }]} />
      <div className="hm-periksa__grid">
        <section className="hm-periksa__facts">
          <p className="hm-periksa__meta">
            <span className={`hm-status hm-status--${tx.status}`}>{STATUS[tx.status]}</span>
            <span>{TYPE[tx.type]}</span>
            <span>{formatDate(tx.date)}</span>
          </p>
          <p className="hm-periksa__amount">
            {tx.type === 'masuk' ? '+' : tx.type === 'keluar' ? '−' : ''}
            {rupiah(tx.amount)}
          </p>
          <h2 className="hm-periksa__title">{tx.description}</h2>

          <dl className="hm-facts">
            <Fact label={tx.type === 'pindah' ? 'Dari kas' : 'Kas'}>{account?.name}</Fact>
            <Fact label="Ke kas">{toAccount?.name}</Fact>
            <Fact label={tx.type === 'masuk' ? 'Sumber dana' : 'Jenis belanja'}>{category}</Fact>
            <Fact label={tx.type === 'masuk' ? 'Dari' : 'Kepada'}>{tx.party}</Fact>
            <Fact label="Pos anggaran">{budget?.name}</Fact>
            <Fact label="Kegiatan">{obj<Edition>(tx.edition)?.title}</Fact>
            <Fact label="Keterangan">{tx.note}</Fact>
            <Fact label="Draf dibuat oleh">{person(tx.createdBy)}</Fact>
            {tx.recordedAt ? (
              <Fact label="Dicatat oleh">
                {person(tx.recordedBy)}, {when(tx.recordedAt)}
              </Fact>
            ) : null}
            <Fact label="Alasan batal">{tx.cancelReason}</Fact>
            <Fact label="Mengoreksi">{corrected ? <a href={href(corrected.id)}>{corrected.number}</a> : null}</Fact>
            <Fact label="Dikoreksi oleh">{correction ? <a href={href(correction.id)}>{`${correction.number} (${STATUS[correction.status].toLowerCase()})`}</a> : null}</Fact>
          </dl>

          {impact.length > 0 && (
            <div className="hm-impact">
              <h3>Saldo setelah dicatat</h3>
              {impact.map((i) => (
                <p key={i.name}>
                  <span>{i.name}</span>
                  <span className="hm-money">
                    {rupiah(i.before)} <span aria-label="menjadi">→</span> <strong>{rupiah(i.after)}</strong>
                  </span>
                </p>
              ))}
              {pagu && (
                <p>
                  <span>Sisa pagu {budget?.name}</span>
                  <span className="hm-money">
                    {rupiah(pagu.before)} <span aria-label="menjadi">→</span> <strong>{rupiah(pagu.after)}</strong>
                  </span>
                </p>
              )}
              {pagu && tx.type === 'keluar' && pagu.after < 0 && <p className="hm-impact__warn">Lewat pagu {rupiah(-pagu.after)}. Tetap bisa dicatat, tetapi pastikan koordinatornya sudah tahu.</p>}
            </div>
          )}
        </section>

        <section className="hm-periksa__receipts" aria-label="Bukti transaksi">
          {files.length === 0 ? (
            <p className="hm-periksa__none">{tx.type === 'pindah' ? 'Pindah kas tidak wajib memakai bukti.' : 'Belum ada bukti.'}</p>
          ) : (
            files.map((f, i) => (
              <figure key={f.id}>
                {f.mimeType?.startsWith('image/') && f.url ? (
                  <a href={f.url} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- berkas privat, harus diminta dengan sesi admin */}
                    <img src={f.url} width={f.width ?? undefined} height={f.height ?? undefined} alt={`Bukti ${i + 1}: ${f.label || f.filename}`} />
                  </a>
                ) : (
                  <p className="hm-periksa__none">Bukti berupa PDF.</p>
                )}
                <figcaption>
                  <span>{f.label || f.filename}</span>
                  <a href={f.url ?? '#'} target="_blank" rel="noreferrer">
                    Buka ukuran penuh
                  </a>
                </figcaption>
              </figure>
            ))
          )}
        </section>

        <section className="hm-periksa__actions">
          {draft ? (
            <FinanceDraftActions
              id={tx.id}
              updatedAt={tx.updatedAt}
              amount={rupiah(tx.amount)}
              blocked={blocked}
              editHref={`${href(tx.id)}?ubah=1`}
              next={next ? { href: href(next.id), count: queue!.totalDocs } : null}
            />
          ) : tx.status === 'draf' ? (
            <p className="hm-periksa__hint">Masih draf dan belum dihitung dalam saldo.</p>
          ) : (
            <>
              <p className="hm-periksa__hint">Transaksi ini terkunci dan tidak bisa diubah.</p>
              {tx.status === 'tercatat' && !correction && holdsRole(user, 'bendahara') && (
                <>
                  <a className="hm-btn hm-btn--ghost" href={`/admin/collections/finance-transactions/create?koreksi=${tx.id}`}>
                    Buat koreksi
                  </a>
                  <p className="hm-periksa__hint">Membuka transaksi pembalik yang sudah terisi. Setelah itu catat lagi transaksi yang benar.</p>
                </>
              )}
            </>
          )}
        </section>
      </div>

      <section className="hm-riwayat">
        <h2>Riwayat</h2>
        <ol>
          {[...(tx.history ?? [])].reverse().map((h) => (
            <li key={h.id}>
              <p>{readable(h.changes ?? '', names)}</p>
              <p className="hm-periksa__hint">
                {h.by}, {when(h.at)}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

/** Menyiapkan pilihan dan isian awal formulir: transaksi baru, koreksi (?koreksi=ID), atau mengubah draf. */
async function FormPage({ doc, payload, searchParams, user }: ServerProps) {
  const access = { user, overrideAccess: false } as const
  const { docs: cash } = await payload.find({ collection: 'cash-accounts', sort: 'id', pagination: false, depth: 0, ...access })
  const { docs: editions } = await payload.find({ collection: 'editions', sort: '-startDate', pagination: false, depth: 0, select: { title: true }, ...access })
  const { docs: periods } = await payload.find({ collection: 'periods', sort: '-year', pagination: false, depth: 0, select: { year: true, status: true }, ...access })
  const { docs: recent } = await payload.find({ collection: 'finance-transactions', sort: '-createdAt', limit: 1, depth: 0, select: { account: true }, ...access })

  const current = doc?.id ? toFormValues(await payload.findByID({ collection: 'finance-transactions', id: doc.id, depth: 1, ...access })) : null
  const reversal = current ? null : await reversalOf(payload, user, Number(searchParams?.koreksi))
  const inUse = new Set([current?.account, current?.toAccount, reversal?.account, reversal?.toAccount])
  const accounts = cash.filter((a) => a.active || inUse.has(String(a.id))).map((a) => ({ value: String(a.id), label: a.name }))
  const { txs } = await loadLedger(payload)
  const activePeriod = periods.find((p) => p.status === 'active')?.id
  // Dibuka dari halaman Anggaran: ?ambil=ID (PJ mengambil dana) atau ?sisa=ID (sisa dana kembali).
  const fromBudget = current || reversal ? null : Number(searchParams?.ambil || searchParams?.sisa) || null
  const usedBudget = Number(current?.budget || reversal?.budget) || fromBudget
  const usedPeriod = usedBudget ? (await payload.findByID({ collection: 'budgets', id: usedBudget, depth: 0, disableErrors: true, ...access }))?.period : null
  const budgetPeriods = [...new Set([activePeriod, usedPeriod as number | null])].filter((p): p is number => Boolean(p))
  const budgets = withUse((await Promise.all(budgetPeriods.map((p) => loadBudgets(payload, p)))).flat(), txs)
  const picked = fromBudget ? budgets.find((b) => b.id === fromBudget) : undefined
  const fromPage: Partial<FormValues> | null = !picked
    ? null
    : {
        budget: String(picked.id),
        edition: picked.edition ? String(picked.edition) : '',
        ...(searchParams?.sisa
          ? { type: 'masuk', source: 'sisa', description: `Sisa dana ${picked.name}` }
          : { type: 'keluar', expenseType: 'kegiatan', description: `Dana ${picked.name}`, amount: picked.left && picked.left > 0 ? String(picked.left) : '' }),
      }
  const last = String(recent[0]?.account ?? '')
  const today = dayKey(new Date())

  return (
    <>
      <SetStepNav
        nav={[
          { label: 'Buku kas', url: '/admin/collections/finance-transactions' },
          ...(doc?.id ? [{ label: doc.number ?? 'Transaksi', url: `/admin/collections/finance-transactions/${doc.id}` }, { label: 'Ubah' }] : [{ label: 'Catat transaksi' }]),
        ]}
      />
      <FinanceForm
        key={doc?.id ?? `baru-${reversal?.corrects ?? ''}-${searchParams?.sisa ? 'sisa' : ''}${picked?.id ?? ''}`}
        id={doc?.id ?? null}
        updatedAt={doc?.updatedAt ?? null}
        today={today}
        accounts={accounts}
        editions={editions.map((e) => ({ value: String(e.id), label: e.title }))}
        budgets={budgets.map((b) => ({ value: String(b.id), label: b.name, department: b.department, left: b.left, edition: b.edition ? String(b.edition) : '' }))}
        periods={periods.map((p) => ({ value: String(p.id), label: `${p.year}${p.status === 'active' ? ' (aktif)' : ''}` }))}
        initial={{
          ...EMPTY_FORM,
          date: today,
          account: accounts.some((a) => a.value === last) ? last : (accounts[0]?.value ?? ''),
          period: String(periods.find((p) => p.status === 'active')?.id ?? ''),
          ...(current ?? reversal ?? fromPage),
        }}
      />
    </>
  )
}

function Fact({ label, children }: { label: string; children?: React.ReactNode }) {
  if (!children) return null
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}
