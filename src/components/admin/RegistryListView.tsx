import { SetStepNav } from '@payloadcms/ui'
import type { Payload, TypedUser } from 'payload'

import { holdsRole, REGISTRY_ROLES } from '@/access'
import { findIssues, inRegistryTab, matchesRegistry, MEMBER_STATUS, type MemberRow, NOT_ALUMNI, PRODI, REGISTRY_TABS } from '@/lib/member-registry'

const BASE = '/admin/collections/member-records'
const PER_PAGE = 100
const num = new Intl.NumberFormat('id-ID')
const STATUS_LABEL = new Map<string, string>(MEMBER_STATUS.map((s) => [s.value, s.value === 'purna' ? 'Alumni' : s.label]))
const PRODI_LABEL = new Map<string, string>(PRODI.map((p) => [p.value, p.label]))

type Props = {
  Description?: React.ReactNode
  payload: Payload
  searchParams?: Record<string, string | string[] | undefined>
  user?: TypedUser
}

/** Daftar buku induk: tab alumni/belum alumni, saringan angkatan, prodi, dan status, lalu tabel per 100 orang. */
export async function RegistryListView({ Description, payload, searchParams, user }: Props) {
  if (!holdsRole(user, ...REGISTRY_ROLES)) return null
  const { docs } = await payload.find({
    collection: 'member-records',
    pagination: false,
    depth: 0,
    select: { name: true, stambuk: true, prodi: true, angkatan: true, algomatik: true, status: true, note: true },
    user,
    overrideAccess: false,
  })
  const all = docs as MemberRow[]
  const issues = findIssues(all)

  const param = (key: string) => (typeof searchParams?.[key] === 'string' ? (searchParams[key] as string).trim() : '')
  const tab = REGISTRY_TABS.find((t) => t.value === param('tampil'))?.value ?? 'semua'
  const query = param('cari').slice(0, 100)
  const years = [...new Set(all.map((r) => r.angkatan))].sort((a, b) => b - a)
  const angkatan = years.find((y) => String(y) === param('angkatan'))
  const prodi = PRODI.find((p) => p.value === param('prodi'))?.value
  // Di tab Alumni dan Keluar statusnya sudah pasti, jadi saringan status tidak ditampilkan.
  const statuses = tab === 'belum-alumni' ? MEMBER_STATUS.filter((s) => NOT_ALUMNI.includes(s.value)) : tab === 'semua' || tab === 'perlu-dicek' ? MEMBER_STATUS : []
  const status = statuses.find((s) => s.value === param('status'))?.value

  const base = all.filter((r) => matchesRegistry(r, { query, angkatan, prodi }))
  const shown = base
    .filter((r) => inRegistryTab(r, tab, issues) && (!status || r.status === status))
    .sort((a, b) => b.angkatan - a.angkatan || (tab === 'perlu-dicek' ? a.stambuk.localeCompare(b.stambuk) : 0) || a.name.localeCompare(b.name, 'id'))
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE))
  const page = Math.min(pages, Math.max(1, Number.parseInt(param('hal'), 10) || 1))
  const rows = shown.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const filtered = Boolean(query || angkatan || prodi || status)

  const link = (next: { tampil?: string; hal?: number; bersih?: boolean }) => {
    const q = new URLSearchParams()
    const target = next.tampil ?? tab
    if (target !== 'semua') q.set('tampil', target)
    if (!next.bersih) {
      if (query) q.set('cari', query)
      if (angkatan) q.set('angkatan', String(angkatan))
      if (prodi) q.set('prodi', prodi)
      if (status && target === tab) q.set('status', status)
    }
    if (next.hal && next.hal > 1) q.set('hal', String(next.hal))
    return q.size ? `${BASE}?${q}` : BASE
  }

  return (
    <div className="hm-buku hm-induk">
      <SetStepNav nav={[{ label: 'Pendataan Anggota' }]} />
      <header className="hm-buku__head">
        <div>
          <h1>Pendataan Anggota</h1>
          {Description}
        </div>
        {holdsRole(user, 'sekretaris') && (
          <a className="hm-btn" href={`${BASE}/create`}>
            Tambah anggota
          </a>
        )}
      </header>

      <div className="hm-buku__tools">
        <nav className="hm-buku__tabs" aria-label="Pilih kelompok">
          {REGISTRY_TABS.map((t) => (
            <a key={t.value} href={link({ tampil: t.value })} aria-current={t.value === tab ? 'page' : undefined}>
              {t.label}
              <span className="hm-buku__count">{num.format(base.filter((r) => inRegistryTab(r, t.value, issues)).length)}</span>
            </a>
          ))}
        </nav>
      </div>

      <form key={`${tab}-${query}-${angkatan}-${prodi}-${status}`} className="hm-induk__filter" role="search" action={BASE}>
        {tab !== 'semua' && <input type="hidden" name="tampil" value={tab} />}
        <label className="hm-induk__cari">
          Cari
          <input type="search" name="cari" defaultValue={query} maxLength={100} placeholder="Nama atau stambuk" />
        </label>
        <label>
          Angkatan
          <select name="angkatan" defaultValue={angkatan ?? ''}>
            <option value="">Semua</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
        <label>
          Program studi
          <select name="prodi" defaultValue={prodi ?? ''}>
            <option value="">Semua</option>
            {PRODI.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        {statuses.length > 0 && (
          <label>
            Status
            <select name="status" defaultValue={status ?? ''}>
              <option value="">Semua</option>
              {statuses.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <button type="submit" className="hm-btn hm-btn--ghost">
          Saring
        </button>
      </form>

      <p className="hm-buku__found" role="status">
        {shown.length ? `${num.format((page - 1) * PER_PAGE + 1)}–${num.format((page - 1) * PER_PAGE + rows.length)} dari ${num.format(shown.length)} data.` : all.length ? 'Tidak ada data yang cocok.' : 'Belum ada data.'}{' '}
        {filtered && <a href={link({ bersih: true })}>Hapus saringan</a>}
      </p>

      {rows.length > 0 && (
        <table className="hm-induk__table">
          <thead>
            <tr>
              <th scope="col">Nama</th>
              <th scope="col">Stambuk</th>
              <th scope="col">Angkatan</th>
              <th scope="col">Program studi</th>
              <th scope="col">Algomatik</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const detail = tab === 'perlu-dicek' ? issues.get(r.id) : r.note
              return (
                <tr key={r.id}>
                  <th scope="row">
                    <a href={`${BASE}/${r.id}`}>{r.name}</a>
                    {detail && <small>{detail}</small>}
                  </th>
                  <td>{r.stambuk}</td>
                  <td>{r.angkatan}</td>
                  <td>{PRODI_LABEL.get(r.prodi)}</td>
                  <td>{r.algomatik}</td>
                  <td>
                    <span className="hm-induk__status" data-status={r.status}>
                      {STATUS_LABEL.get(r.status)}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {pages > 1 && (
        <nav className="hm-buku__years" aria-label="Halaman">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <a key={n} href={link({ hal: n })} aria-current={n === page ? 'page' : undefined} aria-label={`Halaman ${n}`}>
              {n}
            </a>
          ))}
        </nav>
      )}
    </div>
  )
}
