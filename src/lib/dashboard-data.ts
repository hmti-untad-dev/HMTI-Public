import type { CollectionSlug, Payload, TypedUser, Where } from 'payload'

import { FINANCE_ROLES, holdsRole } from '@/access'
import { ADMIN_HELP } from '@/content/admin-help'
import type { Config } from '@/payload-types'

import { dayKey } from './activity-core'
import { groupHref, type GroupKey, type NavGroup, navGroups, type Permissions } from './admin-groups'
import { type Chart, daysBetween, type Figure, inDays, isStale, type List, MONTHS, nextYearly, type Page, perMonth, type Row, type Section, tally, type Task } from './dashboard'
import { byDepartment, totalOf, withUse } from './budget'
import { balanceOf, ledgerForYear, monthlyFlow, rupiah, totalsBy } from './finance'
import { loadBudgets, loadLedger, toLedgerTx } from './finance-data'
import { EXPENSE_TYPES, INCOME_SOURCES } from './finance-options'
import { lastQuarter, quarterEnd, quarterStart, reportTitle } from './finance-report'

type Ctx = { payload: Payload; user: TypedUser; permissions: Permissions; today: string; year: number }
/** Isi satu bagian, ditambah potongannya untuk halaman Dasbor. */
type Part = Pick<Page, 'tasks' | 'figures' | 'charts' | 'lists'> &
  Partial<Pick<Page, 'hero' | 'equation' | 'actions' | 'years' | 'subtitle'>> & {
    section: Omit<Section, 'key' | 'label'>
    home?: { figures?: Figure[]; charts?: Chart[]; lists?: List[] }
  }

const num = new Intl.NumberFormat('id-ID')
// Kunci hari sudah menurut WITA, jadi diformat sebagai UTC supaya tidak bergeser lagi.
const short = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const long = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const clock = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' })
const fmt = (day: string) => short.format(new Date(day))
const key = (iso?: string | null) => (iso ? dayKey(iso) : null)
const col = (slug: string) => `/admin/collections/${slug}`
const only = (slug: string, field: string, value: string) => `${col(slug)}?where[${field}][equals]=${value}`

const can = (c: Ctx, slug: string, what: 'read' | 'create' | 'update') => Boolean(c.permissions.collections?.[slug]?.[what])
/** Formulir publik boleh "dibuat" siapa saja, jadi tugas hanya untuk akun yang boleh mengubah isinya. */
const tasks = (c: Ctx, list: (Task & { slug: string })[]): Task[] => list.filter((t) => t.count > 0 && can(c, t.slug, 'read') && can(c, t.slug, 'update')).map(({ slug: _, ...t }) => t)

/** Semua bacaan memakai hak akses akun yang sedang masuk; koleksi yang tidak boleh dibaca menghasilkan daftar kosong. */
async function all<T extends CollectionSlug>(c: Ctx, collection: T, opts: { where?: Where; sort?: string; limit?: number; depth?: number; select?: Record<string, true> } = {}): Promise<Config['collections'][T][]> {
  if (!can(c, collection, 'read')) return []
  const { limit, depth = 0, ...rest } = opts
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { docs } = await c.payload.find({ collection, depth, pagination: false, ...(limit && { limit }), ...(rest as any), user: c.user, overrideAccess: false })
  return docs as unknown as Config['collections'][T][]
}
async function count(c: Ctx, collection: CollectionSlug, where?: Where) {
  if (!can(c, collection, 'read')) return 0
  return (await c.payload.count({ collection, where, user: c.user, overrideAccess: false })).totalDocs
}

async function konten(c: Ctx): Promise<Part> {
  const [articles, albums, achievements] = await Promise.all([
    all(c, 'articles', { sort: '-publishedAt', select: { title: true, publishedAt: true, category: true, _status: true } }),
    all(c, 'albums', { select: { title: true, photos: true } }),
    count(c, 'achievements'),
  ])
  const live = articles.filter((a) => a._status === 'published' && a.publishedAt)
  const thisYear = live.filter((a) => key(a.publishedAt)!.startsWith(`${c.year}-`))
  const photos = albums.reduce((s, a) => s + (a.photos?.length ?? 0), 0)
  const byMonth: Chart = { kind: 'columns', title: `Berita terbit per bulan ${c.year}`, unit: 'berita', empty: `Belum ada berita terbit tahun ${c.year}.`, points: perMonth(live.map((a) => key(a.publishedAt)!), c.year) }
  const published: Figure = { label: `Berita terbit ${c.year}`, value: num.format(thisYear.length), chart: byMonth, href: col('articles') }
  return {
    actions: can(c, 'articles', 'create') ? [{ label: 'Tulis berita', href: `${col('articles')}/create` }] : [],
    tasks: tasks(c, [
      { slug: 'articles', count: articles.filter((a) => a._status === 'draft').length, label: 'Berita masih draf', hint: 'Periksa lalu terbitkan', href: only('articles', '_status', 'draft'), action: 'Periksa' },
      { slug: 'albums', count: albums.filter((a) => !a.photos?.length).length, label: 'Album tanpa foto', hint: 'Belum tampil menarik di Galeri', href: col('albums'), action: 'Lengkapi' },
    ]),
    figures: [published, { label: 'Foto dokumentasi', value: num.format(photos), note: `dalam ${albums.length} album`, href: col('albums') }, { label: 'Prestasi tercatat', value: num.format(achievements), href: col('achievements') }],
    charts: [
      byMonth,
      { kind: 'bars', title: 'Album dengan foto terbanyak', empty: 'Belum ada foto di album.', rows: albums.map((a) => ({ label: a.title, value: a.photos?.length ?? 0, href: `${col('albums')}/${a.id}` })).filter((r) => r.value > 0).sort((a, b) => b.value - a.value).slice(0, 5) },
    ],
    lists: [{ title: 'Berita terakhir', empty: 'Belum ada berita terbit.', more: { label: 'Semua berita', href: col('articles') }, rows: live.slice(0, 5).map((a) => ({ key: `a${a.id}`, when: fmt(key(a.publishedAt)!), label: a.title, href: `${col('articles')}/${a.id}` })) }],
    section: { status: live[0] ? `Terakhir terbit ${fmt(key(live[0].publishedAt)!)}` : 'Belum ada berita terbit', figures: [{ label: `berita ${c.year}`, value: num.format(thisYear.length) }, { label: 'foto album', value: num.format(photos) }], chart: byMonth },
    home: { figures: [published], charts: [byMonth] },
  }
}

const STATUS: Record<string, string> = { selesai: 'Selesai', berjalan: 'Berjalan', rencana: 'Rencana', ditunda: 'Ditunda' }

async function kegiatan(c: Ctx): Promise<Part> {
  const [raw, days, programs] = await Promise.all([
    all(c, 'editions', { select: { title: true, status: true, startDate: true, endDate: true, album: true } }),
    all(c, 'special-days', { select: { title: true, date: true, recurring: true } }),
    count(c, 'programs'),
  ])
  const editions = raw.map((e) => ({ id: e.id, title: e.title, status: e.status, album: e.album, start: key(e.startDate), end: key(e.endDate) }))
  const thisYear = editions.filter((e) => e.start?.startsWith(`${c.year}-`))
  const done = thisYear.filter((e) => e.status === 'selesai')
  const stale = editions.filter((e) => isStale(e, c.today))
  const agenda = [
    ...editions.filter((e) => e.status !== 'selesai' && e.status !== 'ditunda' && e.start && e.start >= c.today).map((e) => ({ day: e.start!, title: e.title, href: `${col('editions')}/${e.id}`, key: `m${e.id}` })),
    ...editions.filter((e) => e.status === 'berjalan' && e.end && e.end >= c.today && e.start && e.start < c.today).map((e) => ({ day: e.end!, title: `${e.title} berakhir`, href: `${col('editions')}/${e.id}`, key: `s${e.id}` })),
    ...days.map((d) => ({ day: d.recurring ? nextYearly(key(d.date)!, c.today) : key(d.date)!, title: d.title, href: `${col('special-days')}/${d.id}`, key: `h${d.id}` })).filter((d) => d.day >= c.today),
  ].sort((a, b) => a.day.localeCompare(b.day))
  const next = agenda[0]
  const dekat: List = { title: 'Agenda dekat', empty: 'Belum ada agenda berikutnya.', rows: agenda.slice(0, 4).map((a): Row => ({ key: a.key, when: fmt(a.day), label: a.title, end: inDays(daysBetween(c.today, a.day)), href: a.href })) }
  const status: Chart = { kind: 'status', title: `Status kegiatan ${c.year}`, empty: `Belum ada kegiatan tahun ${c.year}.`, rows: Object.entries(STATUS).map(([k, label]) => ({ label, value: thisYear.filter((e) => e.status === k).length })) }
  const upcoming: Figure = next ? { label: 'Terdekat', value: inDays(daysBetween(c.today, next.day)), note: `${next.title}, ${fmt(next.day)}`, href: next.href } : { label: 'Terdekat', value: 'Belum ada', note: 'Tambahkan tanggal di Edisi Kegiatan', href: col('editions') }
  return {
    actions: can(c, 'editions', 'create') ? [{ label: 'Tambah kegiatan', href: `${col('editions')}/create` }] : [],
    tasks: tasks(c, [
      { slug: 'editions', count: stale.length, label: 'Status kegiatan tertinggal', hint: `${stale.slice(0, 2).map((e) => e.title).join(', ')}${stale.length > 2 ? ', dan lainnya' : ''} sudah lewat tanggal`, href: stale.length === 1 ? `${col('editions')}/${stale[0].id}` : `${col('editions')}?where[id][in]=${stale.map((e) => e.id).join(',')}`, action: 'Perbarui' },
    ]),
    hero: upcoming,
    figures: [
      { label: `Kegiatan selesai ${c.year}`, value: `${done.length} dari ${thisYear.length}`, chart: status, href: col('editions') },
      { label: 'Program kerja', value: num.format(programs), href: col('programs') },
    ],
    charts: [
      status,
      { kind: 'progress', title: 'Dokumentasi kegiatan selesai', value: done.filter((e) => e.album).length, total: done.length, unit: 'punya album foto', empty: 'Belum ada kegiatan yang selesai.' },
      { kind: 'columns', title: `Kegiatan dimulai per bulan ${c.year}`, unit: 'kegiatan', empty: `Belum ada kegiatan tahun ${c.year}.`, points: perMonth(thisYear.map((e) => e.start!), c.year) },
    ],
    lists: [dekat, { title: 'Baru selesai', empty: 'Belum ada kegiatan yang selesai.', more: { label: 'Semua kegiatan', href: col('editions') }, rows: editions.filter((e) => e.status === 'selesai' && e.start).map((e) => ({ ...e, last: e.end ?? e.start! })).sort((a, b) => b.last.localeCompare(a.last)).slice(0, 4).map((e) => ({ key: `d${e.id}`, when: fmt(e.last), label: e.title, href: `${col('editions')}/${e.id}` })) }],
    section: { status: next ? `Terdekat: ${next.title}, ${inDays(daysBetween(c.today, next.day))}` : 'Belum ada agenda berikutnya', figures: [{ label: `kegiatan ${c.year}`, value: num.format(thisYear.length) }, { label: 'selesai', value: num.format(done.length) }], chart: status },
    home: { figures: [upcoming], charts: [status], lists: [dekat] },
  }
}

const REQUEST: Record<string, string> = { baru: 'Baru', diproses: 'Diproses', disetujui: 'Disetujui', ditolak: 'Ditolak', selesai: 'Selesai' }

async function layanan(c: Ctx): Promise<Part> {
  const [requests, messages, loans, items] = await Promise.all([
    all(c, 'service-requests', { sort: '-createdAt', depth: 1, select: { service: true, applicantName: true, status: true, createdAt: true } }),
    count(c, 'chat-messages', { status: { equals: 'baru' } }),
    all(c, 'loans', { where: { status: { in: ['dijadwalkan', 'dipinjam'] } }, sort: 'to', depth: 1, select: { item: true, quantity: true, from: true, to: true, status: true } }),
    all(c, 'inventory', { select: { category: true } }),
  ])
  const fresh = requests.filter((r) => r.status === 'baru').length
  const out = loans.filter((l) => l.status === 'dipinjam')
  const seesMail = can(c, 'chat-messages', 'read')
  return {
    actions: can(c, 'loans', 'create') ? [{ label: 'Catat peminjaman', href: `${col('loans')}/create` }] : [],
    tasks: tasks(c, [
      { slug: 'service-requests', count: fresh, label: 'Permintaan layanan baru', hint: 'Periksa suratnya, lalu ubah ke Diproses', href: only('service-requests', 'status', 'baru'), action: 'Periksa' },
      { slug: 'chat-messages', count: messages, label: 'Pesan belum dibalas', hint: 'Dari form Kontak, chat FAQ, dan layanan Bisnis', href: only('chat-messages', 'status', 'baru'), action: 'Balas' },
      { slug: 'loans', count: loans.filter((l) => l.status === 'dijadwalkan' && key(l.from)! <= c.today).length, label: 'Barang siap diambil', hint: 'Ubah ke Dipinjam saat barang diserahkan', href: only('loans', 'status', 'dijadwalkan'), action: 'Buka' },
      { slug: 'loans', count: out.filter((l) => key(l.to)! < c.today).length, label: 'Peminjaman lewat tenggat', hint: 'Hubungi peminjam atau tandai Dikembalikan', href: only('loans', 'status', 'dipinjam'), action: 'Buka' },
    ]),
    figures: [
      { label: 'Permintaan baru', value: num.format(fresh), note: `dari ${requests.length} permintaan`, href: col('service-requests') },
      ...(seesMail ? [{ label: 'Pesan belum dibalas', value: num.format(messages), href: col('chat-messages') }] : []),
      { label: 'Sedang dipinjam', value: num.format(out.length), note: 'peminjaman barang', href: col('loans') },
    ],
    charts: [
      { kind: 'status', title: 'Status permintaan layanan', empty: 'Belum ada permintaan layanan yang masuk.', rows: Object.entries(REQUEST).map(([k, label]) => ({ label, value: requests.filter((r) => r.status === k).length })) },
      { kind: 'bars', title: 'Jenis barang per kategori', empty: 'Inventaris masih kosong.', rows: tally(items.map((i) => i.category ?? 'Tanpa kategori')) },
    ],
    lists: [
      { title: 'Permintaan terbaru', empty: 'Belum ada permintaan layanan yang masuk.', rows: requests.slice(0, 5).map((r) => ({ key: `r${r.id}`, when: fmt(dayKey(r.createdAt)), label: typeof r.service === 'object' && r.service ? r.service.name : 'Layanan', detail: r.applicantName, end: REQUEST[r.status ?? ''] ?? '', href: `${col('service-requests')}/${r.id}` })) },
      { title: 'Barang yang harus kembali', empty: 'Tidak ada barang yang sedang dipinjam.', rows: out.slice(0, 5).map((l) => ({ key: `l${l.id}`, when: fmt(key(l.to)!), label: typeof l.item === 'object' && l.item ? l.item.name : 'Barang', detail: `${l.quantity} dipinjam`, end: key(l.to)! < c.today ? 'lewat tenggat' : inDays(daysBetween(c.today, key(l.to)!)), href: `${col('loans')}/${l.id}` })) },
    ],
    section: { status: fresh ? `${fresh} permintaan baru` : seesMail && messages ? `${messages} pesan belum dibalas` : 'Tidak ada permintaan yang menunggu', figures: [{ label: 'sedang dipinjam', value: num.format(out.length) }, { label: 'jenis barang', value: num.format(items.length) }] },
  }
}

const KIND = new Map<string, string>([...INCOME_SOURCES, ...EXPENSE_TYPES].map((o) => [o.value, o.label]))

async function keuangan(c: Ctx, wanted?: string): Promise<Part | null> {
  // Peran lain hanya mendapat ringkasannya: tanpa daftar transaksi, nama penerima, bukti, dan saldo per kas.
  const full = holdsRole(c.user, ...FINANCE_ROLES)
  const summary = full ? null : await loadLedger(c.payload)
  const [accounts, docs, reports] = await Promise.all([summary?.accounts ?? all(c, 'cash-accounts', { sort: 'id' }), all(c, 'finance-transactions', { depth: 1 }), all(c, 'finance-reports')])
  const items = summary ? summary.txs.map((t, i) => ({ ...t, id: i, status: 'tercatat' as const })) : docs.map((d) => ({ ...toLedgerTx(d), id: d.id, status: d.status }))
  const txs = items.filter((t) => t.status === 'tercatat')
  const drafts = items.filter((t) => t.status === 'draf').sort((a, b) => b.day.localeCompare(a.day))
  const years = [...new Set([c.year, ...txs.map((t) => Number(t.day.slice(0, 4)))])].sort((a, b) => b - a)
  const year = years.find((y) => String(y) === wanted) ?? c.year
  const isNow = year === c.year
  const ledger = ledgerForYear(accounts, txs, year)
  const ofYear = ledger.rows.map((r) => r.tx)
  const flow = monthlyFlow(accounts, txs, year)
  const last = isNow ? Number(c.today.slice(5, 7)) : 12
  const label = (v: string) => KIND.get(v) ?? 'Lainnya'
  const rows = (list: [string, number][]) => list.slice(0, 6).map(([l, value]) => ({ label: l, value }))
  const none = `Belum ada transaksi tercatat tahun ${year}.`
  const delta = ledger.closing - ledger.opening
  const trend: Chart = { kind: 'line', title: `Saldo tiap akhir bulan ${year}`, empty: none, points: accounts.length ? flow.slice(0, last).map((m, i) => ({ label: MONTHS[i], full: `${MONTHS[i]} ${year}`, value: m.balance })) : [] }
  const from = Math.max(0, last - 6)
  const duo: Chart = { kind: 'duo', title: 'Masuk dan keluar, 6 bulan', empty: 'Belum ada uang masuk atau keluar pada rentang ini.', points: flow.slice(from, last).map((m, i) => ({ label: MONTHS[from + i], full: `${MONTHS[from + i]} ${year}`, value: m.income, out: m.expense })) }
  const hero: Figure = { label: isNow ? 'Saldo semua kas' : `Saldo akhir ${year}`, value: rupiah(ledger.closing), note: delta === 0 ? 'Sama dengan awal tahun' : `${delta > 0 ? 'Naik' : 'Turun'} ${rupiah(Math.abs(delta))} sejak awal ${year}`, chart: trend, ...(full && { href: col('finance-transactions') }) }
  const day = `${year}-12-31`
  const lacking = txs.filter((t) => t.receipts === 0 && t.type !== 'pindah').length
  const recent = ofYear.slice().reverse().slice(0, 5)
  const period = (await all(c, 'periods', { where: { year: { equals: year } } }))[0]
  const pagu = withUse(period ? await loadBudgets(c.payload, period.id) : [], txs)
  const paguTotal = totalOf(pagu)
  const due = lastQuarter(c.today)
  const unchecked = reports.filter((r) => !r.checkedAt)
  const reportTasks: Task[] = [
    ...(can(c, 'finance-reports', 'create') && txs.some((t) => t.day >= quarterStart(due.year, due.quarter) && t.day <= quarterEnd(due.year, due.quarter)) && !reports.some((r) => r.year === due.year && Number(r.quarter) === due.quarter)
      ? [{ count: 1, label: 'Laporan 3 bulanan', hint: `${reportTitle(due.year, due.quarter)} belum dibuat`, href: `${col('finance-reports')}/create`, action: 'Buat' }]
      : []),
    ...(c.user.roles?.includes('pengawas') && unchecked.length ? [{ count: unchecked.length, label: 'Laporan perlu diperiksa', hint: 'Cocokkan dengan Buku kas dan buktinya', href: unchecked.length === 1 ? `${col('finance-reports')}/${unchecked[0].id}` : col('finance-reports'), action: 'Periksa' }] : []),
  ]
  const idOf = new Map(items.map((t) => [t.number, t.id]))
  return {
    subtitle: `Tahun ${year}, hanya transaksi yang sudah tercatat`,
    actions: [
      ...(can(c, 'finance-transactions', 'create') && accounts.length ? [{ label: 'Catat transaksi', href: `${col('finance-transactions')}/create` }] : []),
      ...(full && accounts.length ? [{ label: 'Unduh Excel', href: `/api/finance-transactions/buku-kas?tahun=${year}`, download: true }] : []),
    ],
    years: years.length > 1 ? years.map((y) => ({ label: String(y), href: y === c.year ? groupHref('keuangan') : `${groupHref('keuangan')}?tahun=${y}`, current: y === year })) : undefined,
    tasks: [
      ...reportTasks,
      ...tasks(c, [
        { slug: 'cash-accounts', count: accounts.length ? 0 : 1, label: 'Buat kas pertama', hint: 'Isi saldo awalnya sebelum mencatat transaksi', href: `${col('cash-accounts')}/create`, action: 'Buat' },
        { slug: 'finance-transactions', count: drafts.length, label: 'Draf transaksi', hint: 'Cocokkan dengan notanya, lalu catat', href: `${col('finance-transactions')}?tampil=draf`, action: 'Periksa' },
        { slug: 'finance-transactions', count: lacking, label: 'Transaksi tanpa bukti', hint: 'Sudah tercatat, tetapi belum ada notanya', href: `${col('finance-transactions')}?tampil=tanpa-bukti`, action: 'Lihat' },
      ]),
    ],
    hero,
    equation: [{ label: `Saldo awal ${year}`, value: ledger.opening }, { label: 'Masuk', value: ledger.income }, { label: 'Keluar', value: ledger.expense }, { label: isNow ? 'Saldo sekarang' : `Saldo akhir ${year}`, value: ledger.closing }],
    figures: [],
    charts: [
      ...(full ? [{ kind: 'bars' as const, title: isNow ? 'Saldo tiap kas' : `Saldo tiap kas, akhir ${year}`, money: true, empty: 'Belum ada kas.', rows: accounts.map((a) => ({ label: a.name, value: balanceOf(accounts, txs.filter((t) => t.day <= day), a.id), href: `${col('cash-accounts')}/${a.id}` })).sort((a, b) => b.value - a.value) }] : []),
      duo,
      { kind: 'bars', title: 'Belanja menurut jenis', money: true, tone: 'out', empty: `Belum ada belanja tahun ${year}.`, rows: rows(totalsBy(ofYear, 'keluar', (t) => label(t.category ?? ''))) },
      { kind: 'bars', title: 'Sumber pemasukan', money: true, empty: `Belum ada pemasukan tahun ${year}.`, rows: rows(totalsBy(ofYear, 'masuk', (t) => label(t.category ?? ''))) },
      { kind: 'bars', title: 'Belanja menurut kegiatan', money: true, tone: 'out', empty: `Belum ada belanja tahun ${year}.`, rows: rows(totalsBy(ofYear, 'keluar', (t) => t.activity ?? 'Tanpa kegiatan')) },
    ],
    lists: [
      ...(full ? [{ title: 'Transaksi terakhir', empty: none, more: { label: 'Buka buku kas', href: col('finance-transactions') }, rows: recent.map((t) => ({ key: t.number, when: fmt(t.day), label: t.description, detail: t.type === 'pindah' ? 'Pindah kas' : label(t.category ?? ''), end: `${t.type === 'masuk' ? '+' : t.type === 'keluar' ? '−' : ''}${rupiah(t.amount)}`, href: `${col('finance-transactions')}/${idOf.get(t.number)}` })) }] : []),
      ...(pagu.length
        ? [{ title: `Sisa pagu ${rupiah(paguTotal.amount - paguTotal.used)}`, empty: '', more: { label: 'Buka anggaran', href: isNow ? col('budgets') : `${col('budgets')}?periode=${year}` }, rows: byDepartment(pagu).map((g) => ({ key: g.department, label: g.department, detail: g.flexible ? `Fleksibel, sudah diambil ${rupiah(g.rows.reduce((s, r) => s + r.used, 0))}` : `Diambil ${rupiah(g.used)} dari ${rupiah(g.amount)}`, end: g.flexible ? '' : rupiah(g.amount - g.used) })) }]
        : []),
      ...(reports.length
        ? [{ title: 'Laporan 3 bulanan', empty: '', more: { label: 'Semua laporan', href: col('finance-reports') }, rows: reports.slice().sort((a, b) => b.year - a.year || Number(b.quarter) - Number(a.quarter)).slice(0, 4).map((r) => ({ key: `l${r.id}`, label: reportTitle(r.year, Number(r.quarter)), detail: r.checkedAt ? 'Sudah diperiksa BPO' : 'Belum diperiksa BPO', end: r.status === 'terbit' ? 'Terbit' : 'Draf', href: `${col('finance-reports')}/${r.id}` })) }]
        : []),
      ...(drafts.length ? [{ title: 'Draf menunggu', empty: '', rows: drafts.slice(0, 4).map((t) => ({ key: `d${t.id}`, when: fmt(t.day), label: t.description, detail: t.receipts ? 'Ada bukti' : 'Belum ada bukti', end: rupiah(t.amount), href: `${col('finance-transactions')}/${t.id}` })) }] : []),
    ],
    section: { status: !full ? `Sisa pagu ${rupiah(paguTotal.amount - paguTotal.used)}` : drafts.length ? `${drafts.length} draf menunggu dicek` : 'Tidak ada draf yang tertinggal', figures: [{ label: 'saldo', value: rupiah(ledger.closing) }, { label: `keluar ${year}`, value: rupiah(ledger.expense) }], chart: trend },
    home: { charts: [duo] },
  }
}

async function kepengurusan(c: Ctx): Promise<Part> {
  const periods = await all(c, 'periods', { sort: 'year', select: { label: true, year: true, status: true } })
  const active = periods.find((p) => p.status === 'active')
  const [members, people, ...sizes] = await Promise.all([
    active ? all(c, 'memberships', { where: { period: { equals: active.id } }, depth: 1, select: { person: true, department: true, photoOverride: true } }) : [],
    count(c, 'people'),
    ...periods.map((p) => count(c, 'memberships', { period: { equals: p.id } })),
  ])
  const withPhoto = members.filter((m) => m.photoOverride || (typeof m.person === 'object' && m.person?.photo)).length
  const missing = members.length - withPhoto
  const photo: Chart = { kind: 'progress', title: `Foto pengurus ${active?.year ?? ''}`.trim(), value: withPhoto, total: members.length, unit: 'punya foto', empty: 'Belum ada pengurus di periode aktif.' }
  return {
    actions: can(c, 'memberships', 'create') ? [{ label: 'Atur pengurus', href: col('memberships') }] : [],
    tasks: tasks(c, [{ slug: 'people', count: missing, label: 'Pengurus belum punya foto', hint: `Periode aktif ${active?.year ?? ''}`.trim(), href: active ? `${col('people')}?periode=${active.year}` : col('people'), action: 'Lengkapi' }]),
    figures: [
      { label: active ? `Pengurus ${active.year}` : 'Pengurus aktif', value: num.format(members.length), note: active?.label, href: col('memberships') },
      { label: 'Orang tercatat', value: num.format(people), note: `dari ${periods.length} periode`, href: col('people') },
    ],
    charts: [
      photo,
      { kind: 'bars', title: 'Pengurus per departemen', empty: 'Belum ada pengurus di periode aktif.', rows: tally(members.map((m) => (typeof m.department === 'object' && m.department ? m.department.name : 'Di luar departemen'))) },
      { kind: 'columns', title: 'Jumlah pengurus per periode', unit: 'pengurus', empty: 'Belum ada periode.', points: periods.map((p, i) => ({ label: String(p.year), full: p.label, value: sizes[i] })) },
    ],
    lists: [],
    section: { status: missing ? `${missing} pengurus belum punya foto` : 'Semua pengurus aktif sudah punya foto', figures: [{ label: `pengurus ${active?.year ?? ''}`.trim(), value: num.format(members.length) }, { label: 'orang tercatat', value: num.format(people) }], chart: photo },
    home: { charts: [photo] },
  }
}

const ACTION: Record<string, string> = { buat: 'membuat', ubah: 'mengubah', hapus: 'menghapus', masuk: 'masuk ke admin' }

async function sistem(c: Ctx): Promise<Part> {
  const since = new Date(Date.parse(`${c.today}T00:00:00+08:00`) - 13 * 86_400_000)
  const [users, media, noAlt, logs, recent] = await Promise.all([
    count(c, 'users'),
    count(c, 'media'),
    count(c, 'media', { or: [{ alt: { exists: false } }, { alt: { equals: '' } }] }),
    all(c, 'admin-logs', { sort: '-createdAt', limit: 6 }),
    all(c, 'admin-logs', { where: { createdAt: { greater_than_equal: since.toISOString() } }, select: { createdAt: true } }),
  ])
  const seesLogs = can(c, 'admin-logs', 'read')
  const stamps = recent.map((l) => dayKey(l.createdAt))
  const days = Array.from({ length: 14 }, (_, i) => dayKey(new Date(since.getTime() + i * 86_400_000)))
  const alt: Chart = { kind: 'progress', title: 'Foto dengan teks alternatif', value: media - noAlt, total: media, unit: 'sudah diisi', note: 'Dibacakan untuk pengunjung tunanetra', empty: 'Belum ada media.' }
  const activity: List = {
    title: 'Aktivitas terbaru', empty: 'Belum ada aktivitas tercatat.', more: { label: 'Semua log', href: col('admin-logs') },
    rows: logs.map((l) => ({ key: `g${l.id}`, when: clock.format(new Date(l.createdAt)), label: l.action === 'masuk' ? (l.userLabel ?? 'Admin') : (l.title || l.entityLabel || 'Data'), detail: l.action === 'masuk' ? 'masuk ke admin' : `${l.userLabel} ${ACTION[l.action ?? ''] ?? l.action} ${l.entityLabel ?? ''}`.trim() })),
  }
  return {
    actions: can(c, 'users', 'create') ? [{ label: 'Tambah pengguna', href: `${col('users')}/create` }] : [],
    tasks: [],
    figures: [{ label: 'Akun admin', value: num.format(users), href: col('users') }, { label: 'Foto dan berkas', value: num.format(media), href: col('media') }],
    charts: [alt, ...(seesLogs ? [{ kind: 'columns' as const, title: 'Aktivitas admin, 14 hari', unit: 'aktivitas', empty: 'Belum ada aktivitas 14 hari terakhir.', points: days.map((d) => ({ label: String(Number(d.slice(8))), full: fmt(d), value: stamps.filter((s) => s === d).length })) }] : [])],
    lists: seesLogs ? [activity] : [],
    section: { status: logs[0] ? `Aktivitas terakhir ${clock.format(new Date(logs[0].createdAt))}` : 'Pengguna, media, dan pengaturan situs', figures: [{ label: 'akun admin', value: num.format(users) }, { label: 'foto dan berkas', value: num.format(media) }] },
  }
}

const BUILD: Record<GroupKey, (c: Ctx, year?: string) => Promise<Part | null>> = { konten, kegiatan, layanan, keuangan, kepengurusan, sistem }

/** Koleksi yang isinya datang dari pengunjung atau dibuat otomatis: tidak perlu tautan "Tambah". */
const AUTO_FILLED = new Set(['service-requests', 'chat-messages', 'letters', 'loans', 'admin-logs', 'finance-files'])

type Input = { payload: Payload; user: TypedUser; permissions: Permissions }
const context = (i: Input): Ctx => {
  const today = dayKey(new Date())
  return { ...i, today, year: Number(today.slice(0, 4)) }
}

/** Halaman satu bagian. Null bila akun ini tidak boleh membukanya. */
export async function loadGroup(input: Input, groupKey: string, year?: string): Promise<Page | null> {
  const c = context(input)
  const group = navGroups(c.payload, c.permissions).find((g) => g.key === groupKey)
  const part = group && (await BUILD[group.key](c, year))
  if (!group || !part) return null
  const menu = await Promise.all(
    group.entities.map(async (e) => ({
      ...e,
      summary: ADMIN_HELP[e.slug]?.summary,
      count: e.type === 'collections' ? await count(c, e.slug as CollectionSlug) : undefined,
      create: e.type === 'collections' && !AUTO_FILLED.has(e.slug) && can(c, e.slug, 'create') ? `${e.href}/create` : undefined,
    })),
  )
  return { title: group.label, subtitle: part.subtitle ?? long.format(new Date(c.today)), actions: part.actions ?? [], tasks: part.tasks, hero: part.hero, equation: part.equation, figures: part.figures, charts: part.charts, lists: part.lists, years: part.years, menu }
}

/** Halaman Dasbor: potongan terpenting dari setiap bagian yang boleh dibuka akun ini. */
export async function loadHome(input: Input): Promise<Page> {
  const c = context(input)
  const parts = (await Promise.all(navGroups(c.payload, c.permissions).map(async (g) => ({ g, part: await BUILD[g.key](c) })))).flatMap(({ g, part }) => (part ? [{ g, part }] : []))
  const of = (k: GroupKey) => parts.find((p) => p.g.key === k)?.part
  const name = c.user.name?.trim() || c.user.email.split('@')[0]
  const order: GroupKey[] = ['keuangan', 'layanan', 'kegiatan', 'konten', 'kepengurusan', 'sistem']
  const sorted = order.flatMap((k) => of(k) ?? [])
  // Satu tindakan utama per bagian yang benar-benar bisa dikerjakan akun ini, paling banyak dua.
  const quick = [of('keuangan'), of('konten'), of('kegiatan'), of('layanan')].flatMap((p) => p?.actions?.filter((a) => !a.download).slice(0, 1) ?? []).slice(0, 2)
  return {
    title: 'Dasbor',
    subtitle: `Halo, ${name}. ${long.format(new Date(c.today))}`,
    actions: [...quick, { label: 'Buka situs', href: '/', external: true }],
    tasks: sorted.flatMap((p) => p.tasks),
    hero: of('keuangan')?.hero,
    figures: sorted.flatMap((p) => p.home?.figures ?? []),
    charts: sorted.flatMap((p) => p.home?.charts ?? []),
    lists: sorted.flatMap((p) => p.home?.lists ?? []),
    sections: order.flatMap((k) => parts.filter((p) => p.g.key === k).map(({ g, part }) => ({ key: g.key, label: g.label, ...part.section }))),
    menu: [],
  }
}
