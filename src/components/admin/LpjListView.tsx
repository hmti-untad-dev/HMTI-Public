import { SetStepNav } from '@payloadcms/ui'
import type { Payload, TypedUser } from 'payload'

import { holdsRole } from '@/access'
import { departmentNameAt } from '@/lib/data'
import { countStatus, groupBy, highlight, lines, LPJ_KINDS, LPJ_STATUS, type LpjKind, type LpjNote, mainSource, matchesNote, safeUrl } from '@/lib/lpj'

import { AutoFilterForm } from './AutoFilterForm'

const BASE = '/admin/collections/lpj-references'
const STATUS_LABEL = new Map<string, string>(LPJ_STATUS.map((s) => [s.value, s.label]))
const KIND_LABEL = new Map<string, string>(LPJ_KINDS.map((k) => [k.value, k.label]))

type Props = {
  Description?: React.ReactNode
  payload: Payload
  searchParams?: Record<string, string | string[] | undefined>
  user?: TypedUser
}

/**
 * Referensi LPJ untuk dibaca pengurus: dua folder (LPJ Kepengurusan per tahun, LPJ Kegiatan), dengan hasil, kendala, dan
 * saran yang dibuka di tempat. Mencari atau memilih program kerja menampilkan catatan semua tahun dari kedua folder.
 */
export async function LpjListView({ Description, payload, searchParams, user }: Props) {
  if (!user) return null
  const [{ docs }, { docs: periods }, { docs: chairs }] = await Promise.all([
    payload.find({ collection: 'lpj-references', pagination: false, depth: 1, sort: 'title', user, overrideAccess: false }),
    payload.find({ collection: 'periods', pagination: false, depth: 0, sort: '-year', select: { year: true, label: true, status: true } }),
    payload.find({ collection: 'memberships', pagination: false, depth: 1, where: { position: { equals: 'ketua' } }, select: { period: true, person: true } }),
  ])
  const all = docs.map((d): LpjNote => {
    const year = typeof d.period === 'object' ? d.period.year : 0
    const program = d.program && typeof d.program === 'object' ? { id: d.program.id, name: d.program.name } : null
    const department = d.department && typeof d.department === 'object' ? departmentNameAt(d.department, year) : null
    return { id: d.id, title: d.title, kind: d.kind, year, status: d.status, program, department, activity: d.activity ?? '', result: d.result ?? '', obstacles: d.obstacles ?? '', suggestions: d.suggestions ?? '', sourceUrl: safeUrl(d.sourceUrl) }
  })
  const chairOf = new Map(chairs.map((m) => [typeof m.period === 'object' ? m.period?.id : m.period, typeof m.person === 'object' ? m.person?.name : null]))
  const canEdit = holdsRole(user, 'sekretaris')

  const param = (key: string) => (typeof searchParams?.[key] === 'string' ? (searchParams[key] as string).trim() : '')
  const query = param('cari').slice(0, 100)
  const programs = [...new Map(all.flatMap((n) => (n.program ? [[n.program.id, n.program.name] as const] : []))).entries()].sort((a, b) => a[1].localeCompare(b[1], 'id'))
  const program = programs.find(([id]) => String(id) === param('program'))
  const searching = Boolean(query || program)
  const folder: LpjKind = LPJ_KINDS.find((k) => k.value === param('folder'))?.value ?? 'kepengurusan'

  const inFolder = (kind: LpjKind, year?: number) => all.filter((n) => n.kind === kind && (year === undefined || n.year === year))
  const shelf = periods.map((p) => ({ year: p.year, label: p.label, running: p.status === 'active', chair: chairOf.get(p.id) ?? null, notes: inFolder('kepengurusan', p.year), others: inFolder('kegiatan', p.year).length }))
  const period = shelf.find((p) => String(p.year) === param('tahun')) ?? shelf.find((p) => p.notes.length) ?? shelf[0]
  const found = searching ? all.filter((n) => (!program || n.program?.id === program[0]) && (!query || matchesNote(n, query))).sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, 'id')) : []

  const list = (notes: LpjNote[], open: (i: number) => boolean, showKind = false) => (
    <div className="hm-lpj__list">
      {notes.map((n, i) => (
        <Note key={`${n.id}-${query}`} note={n} query={query} open={open(i)} canEdit={canEdit} showKind={showKind} sameProgram={program ? 0 : all.filter((o) => o.program && o.program.id === n.program?.id).length} />
      ))}
    </div>
  )

  return (
    <div className="hm-buku hm-induk hm-lpj">
      <SetStepNav nav={[{ label: 'Referensi LPJ' }]} />
      <header className="hm-buku__head">
        <div>
          <h1>Referensi LPJ</h1>
          {Description}
        </div>
        {canEdit && (
          <a className="hm-btn" href={`${BASE}/create`}>
            Tambah catatan
          </a>
        )}
      </header>

      <AutoFilterForm key={`${query}-${program?.[0]}`} className="hm-induk__filter" role="search" action={BASE}>
        <div className="hm-induk__cari">
          <label htmlFor="cari-lpj">Cari di semua LPJ</label>
          <div>
            <input id="cari-lpj" type="search" name="cari" defaultValue={query} maxLength={100} placeholder="Mis. sponsor, konsumsi, izin" />
            <button type="submit" className="hm-btn hm-btn--ghost">
              Cari
            </button>
          </div>
        </div>
        <label>
          Program kerja
          <select name="program" defaultValue={program?.[0] ?? ''}>
            <option value="">Semua</option>
            {programs.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </AutoFilterForm>

      <nav className="hm-lpj__folders" aria-label="Folder LPJ">
        {LPJ_KINDS.map((k) => (
          <a key={k.value} href={`${BASE}?folder=${k.value}`} aria-current={!searching && k.value === folder ? 'page' : undefined}>
            <b>{k.label}</b>
            <span>
              {k.about} · {k.value === 'kepengurusan' ? `${shelf.filter((p) => p.notes.length).length} periode` : `${inFolder('kegiatan').length} berkas`}
            </span>
          </a>
        ))}
      </nav>

      <div className="hm-lpj__isi">
        {searching ? (
          <section>
            <div className="hm-lpj__judul">
              <div>
                <h2>{program ? `${program[1]}, semua tahun` : `Hasil untuk “${query}”`}</h2>
                <p role="status">
                  {found.length ? `${found.length} catatan dari kedua folder${program && query ? `, memuat “${query}”` : ''}.` : 'Tidak ada catatan yang cocok. Coba kata yang lebih umum, atau lepas pilihan program kerjanya.'}
                </p>
              </div>
              <a className="hm-btn hm-btn--ghost" href={BASE}>
                Kembali ke folder
              </a>
            </div>
            {groupBy(found, (n) => n.year).map((g) => (
              <section key={g.key} className="hm-lpj__grup">
                <h3>{g.key}</h3>
                {list(g.notes, () => found.length <= 12, true)}
              </section>
            ))}
          </section>
        ) : folder === 'kegiatan' ? (
          groupBy([...inFolder('kegiatan')].sort((a, b) => b.year - a.year), (n) => n.year).map((g) => (
            <section key={g.key} className="hm-lpj__grup">
              <h2>{g.key}</h2>
              {list(g.notes, () => false)}
            </section>
          ))
        ) : (
          <>
            <nav aria-label="Periode kepengurusan">
              <ul className="hm-lpj__rak">
                {shelf.map((p) => (
                  <li key={p.year}>
                    <a href={`${BASE}?tahun=${p.year}`} aria-current={p === period ? 'true' : undefined} data-kosong={p.notes.length ? undefined : ''}>
                      <b>{p.year}</b>
                      <span className="hm-lpj__ketua">{p.chair ?? 'Ketua belum tercatat'}</span>
                      {p.notes.length > 0 && <StatusBar notes={p.notes} />}
                      <small>{p.notes.length ? `${p.notes.length} catatan` : p.running ? 'Masih berjalan' : 'LPJ belum ada'}</small>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            {period && (
              <section>
                <div className="hm-lpj__judul">
                  <div>
                    <h2>{period.label}</h2>
                    {period.chair && <p>Ketua Umum {period.chair}</p>}
                  </div>
                  {mainSource(period.notes) && (
                    <a className="hm-btn hm-btn--ghost" href={mainSource(period.notes)!} target="_blank" rel="noopener noreferrer">
                      Buka LPJ asli di Drive
                    </a>
                  )}
                </div>
                {period.notes.length > 0 ? (
                  <ul className="hm-lpj__legenda">
                    {countStatus(period.notes).map((s) => (
                      <li key={s.value}>
                        <i className="hm-kotak" data-status={s.value} /> <b>{s.count}</b> {s.label.toLowerCase()}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="hm-empty">
                    {period.running ? 'LPJ dibuat di akhir kepengurusan.' : 'LPJ kepengurusan ini belum ditemukan. Kalau kamu punya berkasnya, serahkan ke sekretaris supaya bisa ditambahkan.'}
                    {period.others > 0 && (
                      <>
                        {' '}
                        Ada {period.others} LPJ kegiatan dari tahun ini di folder <a href={`${BASE}?folder=kegiatan`}>LPJ Kegiatan</a>.
                      </>
                    )}
                  </p>
                )}
                {groupBy(period.notes, (n) => n.department)
                  .sort((a, b) => Number(!a.key) - Number(!b.key) || (a.key ?? '').localeCompare(b.key ?? '', 'id'))
                  .map((g, gi) => (
                    <section key={g.key ?? '-'} className="hm-lpj__grup">
                      <h3>{g.key ?? 'Tanpa departemen'}</h3>
                      {list(g.notes, (i) => gi === 0 && i === 0)}
                    </section>
                  ))}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function StatusBar({ notes }: { notes: LpjNote[] }) {
  return (
    <span className="hm-lpj__bar" aria-hidden="true">
      {countStatus(notes).map((s) => s.count > 0 && <i key={s.value} data-status={s.value} style={{ flexGrow: s.count }} />)}
    </span>
  )
}

function Marked({ text, query }: { text: string; query: string }) {
  return highlight(text, query).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : p.text))
}

type NoteProps = { note: LpjNote; query: string; open: boolean; canEdit: boolean; showKind: boolean; sameProgram: number }

/** Satu kegiatan: ringkas saat tertutup, lengkap dengan hasil, kendala, dan saran saat dibuka. */
function Note({ note: n, query, open, canEdit, showKind, sameProgram }: NoteProps) {
  const parts = [
    { label: 'Hasil', items: lines(n.result) },
    { label: 'Kendala', items: lines(n.obstacles) },
    { label: 'Saran', items: lines(n.suggestions) },
  ].filter((p) => p.items.length)
  const lessons = parts.filter((p) => p.label !== 'Hasil')
  const summary = (lessons.length ? lessons : parts).map((p) => `${p.items.length} ${p.label.toLowerCase()}`).join(', ') || 'Tanpa evaluasi'
  return (
    <details className="hm-lpj__item" open={open}>
      <summary>
        <span className="hm-lpj__nama">
          <b>
            <Marked text={n.title} query={query} />
          </b>
          <span>{showKind ? KIND_LABEL.get(n.kind) : n.activity}</span>
        </span>
        <span className="hm-lpj__jumlah">{summary}</span>
        <span className="hm-lpj__status">
          <i className="hm-kotak" data-status={n.status} />
          {STATUS_LABEL.get(n.status)}
        </span>
      </summary>
      <div className="hm-lpj__buka">
        {n.activity && (
          <p>
            <Marked text={n.activity} query={query} />
          </p>
        )}
        {parts.length > 0 ? (
          <div className="hm-lpj__kolom">
            {parts.map((p) => (
              <div key={p.label}>
                <h4>{p.label}</h4>
                <ul>
                  {p.items.map((item) => (
                    <li key={item}>
                      <Marked text={item} query={query} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p className="hm-empty">Berkas ini tidak memuat evaluasi.</p>
        )}
        <div className="hm-lpj__aksi">
          {n.program && sameProgram > 1 && (
            <a href={`${BASE}?program=${n.program.id}`}>
              Bandingkan {sameProgram} catatan {n.program.name}
            </a>
          )}
          {n.sourceUrl && (
            <a href={n.sourceUrl} target="_blank" rel="noopener noreferrer">
              Berkas asli di Drive
            </a>
          )}
          {canEdit && <a href={`${BASE}/${n.id}`}>Ubah catatan</a>}
        </div>
      </div>
    </details>
  )
}
