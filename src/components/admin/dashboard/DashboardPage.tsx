import type { ReactNode } from 'react'

import type { Chart, Equation, Figure, List, Page, Task, View } from '@/lib/dashboard'
import { groupHref, GROUPS } from '@/lib/admin-groups'
import { rupiah } from '@/lib/finance'

import { ChartBody } from './Charts'
import { GroupIcon } from './Icons'
import { ViewSwitcher } from './ViewSwitcher'

function Tasks({ tasks }: { tasks: Task[] }) {
  if (tasks.length === 0) return <p className="hm-dim">Tidak ada yang menunggu. Tugas baru untuk jabatanmu akan muncul di sini.</p>
  return (
    <ul className="hm-tasks">
      {tasks.map((t) => (
        <li key={t.label}>
          <strong>{t.count}</strong>
          <p>
            <b>{t.label}</b>
            <span>{t.hint}</span>
          </p>
          <a className="hm-btn hm-btn--ghost" href={t.href} aria-label={`${t.action}: ${t.label}`}>
            {t.action}
          </a>
        </li>
      ))}
    </ul>
  )
}

function Rows({ list }: { list: List }) {
  return (
    <>
      {list.rows.length === 0 ? (
        <p className="hm-dim">{list.empty}</p>
      ) : (
        <ul className="hm-rows">
          {list.rows.map((r) => {
            const body = (
              <>
                {r.when && <time>{r.when}</time>}
                <span>
                  <b>{r.label}</b>
                  {r.detail && <small>{r.detail}</small>}
                </span>
                {r.end && <em>{r.end}</em>}
              </>
            )
            return <li key={r.key}>{r.href ? <a href={r.href}>{body}</a> : <div>{body}</div>}</li>
          })}
        </ul>
      )}
      {list.more && (
        <a className="hm-more" href={list.more.href}>
          {list.more.label}
        </a>
      )}
    </>
  )
}

function Value({ figure: f, big }: { figure: Figure; big?: boolean }) {
  return (
    <>
      <p className={`hm-num${big ? ' is-big' : ''}`}>{f.href ? <a href={f.href}>{f.value}</a> : f.value}</p>
      {f.note && <p className="hm-dim">{f.note}</p>}
    </>
  )
}

function Tile({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`hm-tile ${className}`}>
      <h2>{title}</h2>
      {children}
    </section>
  )
}

const size = (c: Chart) => (c.kind === 'columns' || c.kind === 'line' ? 'is-wide' : c.kind === 'progress' ? 'is-slim' : '')

/** Ubin berbagai ukuran: angka utama dan tugas di atas, grafik mengisi sisanya. */
function Bento({ page: p }: { page: Page }) {
  // Di Keuangan grafik saldo memimpin; di halaman lain daftar tugas yang memimpin.
  const ledger = p.equation && p.hero
  const [first, ...rest] = p.lists
  // Tanpa daftar, grafik terakhir mengisi ubin tugas supaya tidak kosong.
  const filler = ledger || first ? undefined : p.charts.at(-1)
  const charts = p.charts.filter((c) => c !== filler)
  // Angka yang grafiknya sudah punya ubin sendiri tidak diulang.
  const titles = new Set(p.charts.map((c) => c.title))
  const figures = p.figures.filter((f) => !(p.sections && f.chart && titles.has(f.chart.title)))
  return (
    <>
      <div className="hm-bento">
        {ledger ? (
          <Tile title={p.hero!.label} className="is-lead">
            <Value figure={p.hero!} big />
            <ChartBody chart={p.hero!.chart!} />
            <EquationRow items={p.equation!} />
          </Tile>
        ) : (
          <Tile title="Perlu ditindaklanjuti" className="is-lead">
            <Tasks tasks={p.tasks} />
            {first && (
              <div className="hm-tile__foot">
                <h2>{first.title}</h2>
                <Rows list={first} />
              </div>
            )}
            {filler && (
              <div className="hm-tile__foot">
                <h2>{filler.title}</h2>
                <ChartBody chart={filler} />
              </div>
            )}
          </Tile>
        )}
        <div className="hm-bento__side">
          {ledger ? (
            <Tile title="Perlu ditindaklanjuti" className="is-full">
              <Tasks tasks={p.tasks} />
            </Tile>
          ) : (
            p.hero && (
              <Tile title={p.hero.label} className="is-brand is-wide">
                <Value figure={p.hero} />
                {p.hero.chart && <ChartBody chart={p.hero.chart} mini />}
              </Tile>
            )
          )}
          {figures.map((f) => (
            <Tile key={f.label} title={f.label}>
              <Value figure={f} />
            </Tile>
          ))}
          {charts.slice(0, ledger ? 1 : 2).map((c) => (
            <Tile key={c.title} title={c.title} className={size(c)}>
              <ChartBody chart={c} />
            </Tile>
          ))}
        </div>
      </div>
      <div className="hm-bento__side">
        {charts.slice(ledger ? 1 : 2).map((c) => (
          <Tile key={c.title} title={c.title} className={size(c)}>
            <ChartBody chart={c} />
          </Tile>
        ))}
        {(ledger ? p.lists : rest).map((l) => (
          <Tile key={l.title} title={l.title} className="is-wide">
            <Rows list={l} />
          </Tile>
        ))}
      </div>
    </>
  )
}

/** Tugas dan daftar di kiri, angka di kanan. */
function Kerja({ page: p }: { page: Page }) {
  // Grafik yang sudah tampil kecil di samping angkanya tidak digambar lagi di bawahnya.
  const shown = new Set([p.hero, ...p.figures].flatMap((f) => (f?.chart && f !== p.hero ? [f.chart.title] : [])))
  const charts = p.charts.filter((c) => !shown.has(c.title))
  return (
    <div className="hm-kerja">
      <div>
        <section>
          <h2>Perlu ditindaklanjuti</h2>
          <Tasks tasks={p.tasks} />
        </section>
        {p.lists.map((l) => (
          <section key={l.title}>
            <h2>{l.title}</h2>
            <Rows list={l} />
          </section>
        ))}
      </div>
      <aside aria-label="Angka penting">
        {p.hero && (
          <section>
            <h2>{p.hero.label}</h2>
            <Value figure={p.hero} big />
            {p.hero.chart && <ChartBody chart={p.hero.chart} mini />}
          </section>
        )}
        {p.figures.length > 0 && (
          <ul className="hm-kv">
            {p.figures.map((f) => (
              <li key={f.label}>
                <div>
                  <h2>{f.label}</h2>
                  <Value figure={f} />
                </div>
                {f.chart && <ChartBody chart={f.chart} mini />}
              </li>
            ))}
          </ul>
        )}
        {charts.map((c) => (
          <section key={c.title}>
            <h2>{c.title}</h2>
            <ChartBody chart={c} />
          </section>
        ))}
      </aside>
    </div>
  )
}

function EquationRow({ items }: { items: Equation }) {
  return (
    <dl className="hm-eq">
      {items.map((e, i) => (
        <div key={e.label} data-op={['', '+', '−', '='][i]}>
          <dt>{e.label}</dt>
          <dd>{rupiah(e.value)}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Berurutan dari atas ke bawah seperti laporan. Di Dasbor: satu baris per bagian. */
function Laporan({ page: p }: { page: Page }) {
  if (p.sections)
    return (
      <>
        <ul className="hm-secs">
          {p.sections.map((s) => (
            <li key={s.key}>
              <GroupIcon name={s.key} />
              <div>
                <h2>
                  <a href={groupHref(s.key)}>{s.label}</a>
                </h2>
                <p className="hm-dim">{s.status}</p>
              </div>
              <dl>
                {s.figures.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="hm-secs__chart">{s.chart && <ChartBody chart={s.chart} mini />}</div>
            </li>
          ))}
        </ul>
        <div className="hm-lap">
          <section>
            <h2>Perlu ditindaklanjuti</h2>
            <Tasks tasks={p.tasks} />
          </section>
          {p.lists.slice(0, 1).map((l) => (
            <section key={l.title}>
              <h2>{l.title}</h2>
              <Rows list={l} />
            </section>
          ))}
        </div>
      </>
    )
  const figures = [...(p.equation ? [] : p.hero ? [p.hero] : []), ...p.figures]
  return (
    <>
      {p.equation && <EquationRow items={p.equation} />}
      {figures.length > 0 && (
        <dl className="hm-strip">
          {figures.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.href ? <a href={f.href}>{f.value}</a> : f.value}</dd>
              {f.note && <dd className="hm-dim">{f.note}</dd>}
            </div>
          ))}
        </dl>
      )}
      <div className="hm-lap">
        {p.equation && p.hero?.chart && (
          <section className="is-full">
            <h2>{p.hero.chart.title}</h2>
            <ChartBody chart={p.hero.chart} />
          </section>
        )}
        {p.charts.map((c) => (
          <section key={c.title}>
            <h2>{c.title}</h2>
            <ChartBody chart={c} />
          </section>
        ))}
        {p.lists.map((l) => (
          <section key={l.title}>
            <h2>{l.title}</h2>
            <Rows list={l} />
          </section>
        ))}
        <section>
          <h2>Perlu ditindaklanjuti</h2>
          <Tasks tasks={p.tasks} />
        </section>
      </div>
    </>
  )
}

const LAYOUT = { bento: Bento, kerja: Kerja, laporan: Laporan }

/** Kerangka Dasbor dan halaman bagian: judul, pilihan tampilan, isi, lalu daftar menu. Datanya sama untuk ketiga tampilan. */
export function DashboardPage({ page: p, view, groups, children }: { page: Page; view: View; groups: string[]; children?: ReactNode }) {
  const Layout = LAYOUT[view]
  return (
    <div className="hm-dash" data-view={view}>
      <header className="hm-dash__head">
        <div>
          <h1>{p.title}</h1>
          <p className="hm-dim">{p.subtitle}</p>
        </div>
        <div className="hm-dash__acts">
          {p.actions.map((a, i) => (
            <a key={a.href} className={`hm-btn${i || a.external || a.download ? ' hm-btn--ghost' : ''}`} href={a.href} {...(a.download && { download: true })} {...(a.external && { target: '_blank', rel: 'noreferrer' })}>
              {a.label}
            </a>
          ))}
          <ViewSwitcher key={view} view={view} />
        </div>
      </header>
      <div className="hm-dash__bar">
        {p.years && (
          <nav className="hm-buku__years" aria-label="Pilih tahun">
            {p.years.map((y) => (
              <a key={y.label} href={y.href} aria-current={y.current ? 'page' : undefined}>
                {y.label}
              </a>
            ))}
          </nav>
        )}
      </div>

      <Layout page={p} />

      {p.menu.length > 0 && (
        <section className="hm-menu">
          <h2>Menu {p.title}</h2>
          <ul>
            {p.menu.map((m) => (
              <li key={m.slug}>
                <div>
                  <a href={m.href}>{m.label}</a>
                  {m.summary && <p className="hm-dim">{m.summary}</p>}
                </div>
                <span>{m.count === undefined ? 'Pengaturan' : `${m.count} isi`}</span>
                {m.create ? (
                  <a className="hm-btn hm-btn--ghost" href={m.create} aria-label={`Tambah ${m.label}`}>
                    Tambah
                  </a>
                ) : (
                  <span />
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {p.sections && view !== 'laporan' && (
        <nav className="hm-jump" aria-label="Semua bagian">
          {GROUPS.filter((g) => groups.includes(g.key)).map((g) => (
            <a key={g.key} href={groupHref(g.key)}>
              <GroupIcon name={g.key} />
              {g.label}
            </a>
          ))}
        </nav>
      )}
      {children}
    </div>
  )
}
