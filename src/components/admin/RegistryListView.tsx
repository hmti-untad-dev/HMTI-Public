import { SetStepNav } from '@payloadcms/ui'
import type { Payload, TypedUser } from 'payload'

import { holdsRole, REGISTRY_ROLES } from '@/access'
import { findIssues, groupOf, inRegistryTab, matchesRegistry, MEMBER_STATUS, type MemberRow, NOT_ALUMNI, pageWindow, PRODI, REGISTRY_TABS, summarizeByYear } from '@/lib/member-registry'

import { AutoFilterForm } from './AutoFilterForm'
import { RegistryYears } from './RegistryYears'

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

/** Daftar buku induk: tab kelompok (sekaligus legenda warna), grafik per angkatan, saringan, lalu tabel per 100 orang. */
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

  // Tanpa angkatan, supaya grafik tetap memperlihatkan angkatan lain sebagai pilihan.
  const anyYear = all.filter((r) => matchesRegistry(r, { query, prodi }))
  const base = angkatan ? anyYear.filter((r) => r.angkatan === angkatan) : anyYear
  const inTab = (r: MemberRow) => inRegistryTab(r, tab, issues) && (!status || r.status === status)
  const summary = summarizeByYear(anyYear.filter(inTab), years)
  const shown = base
    .filter(inTab)
    .sort((a, b) => b.angkatan - a.angkatan || (tab === 'perlu-dicek' ? a.stambuk.localeCompare(b.stambuk) : 0) || a.name.localeCompare(b.name, 'id'))
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE))
  const page = Math.min(pages, Math.max(1, Number.parseInt(param('hal'), 10) || 1))
  const rows = shown.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const yearTotal = new Map(summary.map((y) => [y.angkatan, y.total]))
  const byYear = [...new Set(rows.map((r) => r.angkatan))].map((year) => ({ year, rows: rows.filter((r) => r.angkatan === year) }))
  // Angkatan pertama di halaman ini bisa jadi sambungan dari halaman sebelumnya.
  const continued = page > 1 && shown[(page - 1) * PER_PAGE - 1]?.angkatan === rows[0]?.angkatan

  const now = { tampil: tab as string, cari: query, angkatan: angkatan ? String(angkatan) : '', prodi: prodi ?? '', status: status ?? '', hal: '' }
  /** Alamat dengan sebagian saringan diganti. Halaman selalu kembali ke awal kecuali disebut. */
  const link = (next: Partial<typeof now>) => {
    const q = new URLSearchParams()
    for (const [k, v] of Object.entries({ ...now, ...next })) if (v && !(k === 'tampil' && v === 'semua') && !(k === 'hal' && v === '1')) q.set(k, v)
    return q.size ? `${BASE}?${q}` : BASE
  }
  const active = [
    query && { label: `Cari: ${query}`, href: link({ cari: '' }) },
    angkatan && { label: `Angkatan ${angkatan}`, href: link({ angkatan: '' }) },
    prodi && { label: PRODI_LABEL.get(prodi)!, href: link({ prodi: '' }) },
    status && { label: `Status: ${STATUS_LABEL.get(status)}`, href: link({ status: '' }) },
  ].filter((f) => !!f)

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
            <a key={t.value} href={link({ tampil: t.value, ...(t.value !== tab && { status: '' }) })} aria-current={t.value === tab ? 'page' : undefined}>
              {t.value !== 'semua' && t.value !== 'perlu-dicek' && <i className="hm-kotak" data-group={t.value} />}
              {t.label}
              <span className="hm-buku__count">{num.format(base.filter((r) => inRegistryTab(r, t.value, issues)).length)}</span>
            </a>
          ))}
        </nav>
      </div>

      {all.length > 0 && <RegistryYears years={summary} current={angkatan} hrefFor={(y) => link({ angkatan: y ? String(y) : '' })} />}

      <AutoFilterForm key={`${tab}-${query}-${angkatan}-${prodi}-${status}`} className="hm-induk__filter" role="search" action={BASE}>
        {tab !== 'semua' && <input type="hidden" name="tampil" value={tab} />}
        <div className="hm-induk__cari">
          <label htmlFor="cari-anggota">Cari orang</label>
          <div>
            <input id="cari-anggota" type="search" name="cari" defaultValue={query} maxLength={100} placeholder="Nama atau stambuk" />
            <button type="submit" className="hm-btn hm-btn--ghost">
              Cari
            </button>
          </div>
        </div>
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
      </AutoFilterForm>

      <div className="hm-induk__hasil">
        <p role="status">
          {shown.length ? (
            <>
              <b>{num.format(shown.length)} orang</b>
              {pages > 1 && ` · menampilkan ${num.format((page - 1) * PER_PAGE + 1)}–${num.format((page - 1) * PER_PAGE + rows.length)}`}
            </>
          ) : all.length ? (
            'Tidak ada data yang cocok. Lepas salah satu saringan, atau periksa ejaan nama dan stambuknya.'
          ) : (
            'Belum ada data. Mulai dengan tombol Tambah anggota.'
          )}
        </p>
        {active.length > 0 && (
          <ul aria-label="Saringan aktif">
            {active.map((f) => (
              <li key={f.label}>
                <a href={f.href} aria-label={`Lepas saringan ${f.label}`}>
                  {f.label} <span aria-hidden="true">×</span>
                </a>
              </li>
            ))}
            {active.length > 1 && (
              <li>
                <a className="is-plain" href={link({ cari: '', angkatan: '', prodi: '', status: '' })}>
                  Hapus semua
                </a>
              </li>
            )}
          </ul>
        )}
      </div>

      {rows.length > 0 && (
        <table className="hm-induk__table">
          <thead>
            <tr>
              <th scope="col">Nama</th>
              <th scope="col">Stambuk</th>
              <th scope="col">Program studi</th>
              <th scope="col">Algomatik</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          {byYear.map((g, i) => (
            <tbody key={g.year}>
              <tr className="hm-induk__tahun">
                <th scope="rowgroup" colSpan={5}>
                  <b>{g.year}</b> {num.format(yearTotal.get(g.year) ?? g.rows.length)} orang{i === 0 && continued && ', lanjutan'}
                </th>
              </tr>
              {g.rows.map((r) => {
                const detail = tab === 'perlu-dicek' ? issues.get(r.id) : r.note
                return (
                  <tr key={r.id}>
                    <th scope="row">
                      <a href={`${BASE}/${r.id}`}>{r.name}</a>
                      {detail && <small>{detail}</small>}
                    </th>
                    <td className="hm-induk__stambuk">{r.stambuk}</td>
                    <td>{PRODI_LABEL.get(r.prodi)}</td>
                    <td>{r.algomatik || <span className="hm-induk__kosong">Belum ikut</span>}</td>
                    <td className="hm-induk__status">
                      <i className="hm-kotak" data-group={groupOf(r.status)} />
                      {STATUS_LABEL.get(r.status)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          ))}
        </table>
      )}

      {pages > 1 && (
        <nav className="hm-induk__hal" aria-label="Halaman">
          {page > 1 && (
            <a href={link({ hal: String(page - 1) })} rel="prev">
              ← Sebelumnya
            </a>
          )}
          {pageWindow(page, pages).map((n, i) =>
            n ? (
              <a key={n} className="is-n" href={link({ hal: String(n) })} aria-current={n === page ? 'page' : undefined} aria-label={`Halaman ${n}`}>
                {n}
              </a>
            ) : (
              <span key={`jeda-${i}`} aria-hidden="true">
                …
              </span>
            ),
          )}
          {page < pages && (
            <a href={link({ hal: String(page + 1) })} rel="next">
              Berikutnya →
            </a>
          )}
        </nav>
      )}
    </div>
  )
}
