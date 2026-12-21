import type { Chart, Point } from '@/lib/dashboard'
import { rupiah } from '@/lib/finance'

const num = new Intl.NumberFormat('id-ID')
const compact = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 })
/** 2500000 -> "2,5 jt", 750000 -> "750 rb". Untuk label sempit; angka penuhnya ada di keterangan. */
const brief = (n: number) => (Math.abs(n) >= 1e6 ? `${compact.format(n / 1e6)} jt` : Math.abs(n) >= 1e3 ? `${compact.format(n / 1e3)} rb` : num.format(n))
/** Batas atas sumbu: 1, 2, 4, 5, atau 10 kali pangkat sepuluh, supaya garis tengahnya angka bulat. */
const ceil = (n: number) => {
  const p = 10 ** Math.floor(Math.log10(Math.max(n, 1)))
  return ([1, 2, 4, 5, 8, 10].find((m) => m * p >= n) ?? 10) * p
}
const pct = (v: number, max: number) => (max > 0 ? Math.max(0, (v / max) * 100) : 0)

/** Grafik tanpa data lebih membingungkan daripada membantu, jadi diganti satu kalimat. */
export function isEmpty(c: Chart) {
  if (c.kind === 'progress') return c.total === 0
  if (c.kind === 'duo') return c.points.every((p) => !p.value && !p.out)
  if (c.kind === 'line') return c.points.length === 0 || c.points.every((p) => p.value === 0)
  if (c.kind === 'columns') return c.points.every((p) => !p.value)
  return c.rows.every((r) => !r.value)
}

/** Isi grafik untuk pembaca layar; gambarnya sendiri disembunyikan dari mereka. */
function Spoken({ items }: { items: string[] }) {
  return <p className="hm-sr">{items.join('; ')}</p>
}

function Line({ points, mini }: { points: Point[]; mini?: boolean }) {
  const max = ceil(Math.max(...points.map((p) => p.value)))
  const min = Math.min(0, ...points.map((p) => p.value))
  const x = (i: number) => (points.length === 1 ? 100 : (i / (points.length - 1)) * 100)
  const y = (v: number) => 100 - ((v - min) / (max - min)) * 100
  const last = points.length - 1
  return (
    <div className={`hm-line${mini ? ' is-mini' : ''}`}>
      <Spoken items={points.map((p) => `${p.full} ${rupiah(p.value)}`)} />
      <div className="hm-line__plot" aria-hidden="true">
        {!mini &&
          [max, (max + min) / 2, min].map((v) => (
            <span key={v} className="hm-line__grid" style={{ top: `${y(v)}%` }}>
              <i>{brief(v)}</i>
            </span>
          ))}
        <div className="hm-line__area">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline points={(points.length === 1 ? [{ ...points[0] }, points[0]] : points).map((p, i) => `${points.length === 1 ? i * 100 : x(i)},${y(p.value)}`).join(' ')} vectorEffect="non-scaling-stroke" />
          </svg>
          <b className="hm-line__dot" style={{ left: `${x(last)}%`, top: `${y(points[last].value)}%` }} />
          {!mini &&
            points.map((p, i) => (
              <span key={p.full} className="hm-line__hit" style={{ left: `${x(i)}%` }}>
                <b style={{ top: `${y(p.value)}%` }} />
                <em className={x(i) > 50 ? 'is-left' : ''} style={{ top: `${y(p.value)}%` }}>
                  {p.full}: {rupiah(p.value)}
                </em>
              </span>
            ))}
        </div>
      </div>
      {!mini && (
        <div className="hm-line__axis" aria-hidden="true">
          {points.map((p, i) => (
            <span key={p.full} style={{ left: `${x(i)}%` }} className={(last - i) % 2 ? 'is-minor' : ''}>
              {p.label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function Columns({ points, unit, mini }: { points: Point[]; unit: string; mini?: boolean }) {
  const max = Math.max(...points.map((p) => p.value))
  return (
    <div className={`hm-cols${mini ? ' is-mini' : ''}`}>
      <Spoken items={points.map((p) => `${p.full} ${p.value} ${unit}`)} />
      <div className="hm-cols__row" aria-hidden="true">
        {points.map((p) => (
          <div key={p.full} title={mini ? undefined : `${p.full}: ${num.format(p.value)} ${unit}`}>
            {!mini && <span>{num.format(p.value)}</span>}
            <i style={{ flexBasis: `${pct(p.value, max)}%` }} />
          </div>
        ))}
      </div>
      {!mini && (
        <div className="hm-cols__axis" aria-hidden="true">
          {points.map((p) => (
            <span key={p.full}>{points.length > 8 && Number.isNaN(Number(p.label)) ? p.label[0] : p.label}</span>
          ))}
        </div>
      )}
    </div>
  )
}

function Duo({ points }: { points: (Point & { out: number })[] }) {
  const max = Math.max(...points.flatMap((p) => [p.value, p.out]))
  return (
    <div className="hm-duo">
      <p className="hm-legend" aria-hidden="true">
        <span className="is-in">Masuk</span>
        <span className="is-out">Keluar</span>
      </p>
      <Spoken items={points.map((p) => `${p.full} masuk ${rupiah(p.value)}, keluar ${rupiah(p.out)}`)} />
      <div className="hm-duo__rows" aria-hidden="true">
        {points.map((p) => (
          <div key={p.full}>
            <span>{p.label}</span>
            <div title={`${p.full}: masuk ${rupiah(p.value)}, keluar ${rupiah(p.out)}`}>
              <p>
                <i className="is-in" style={{ flexBasis: `${pct(p.value, max)}%` }} />
                <b>{brief(p.value)}</b>
              </p>
              <p>
                <i className="is-out" style={{ flexBasis: `${pct(p.out, max)}%` }} />
                <b>{brief(p.out)}</b>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Menggambar satu grafik. `mini`: versi kecil di samping angka, tanpa label karena angkanya sudah tertulis. */
export function ChartBody({ chart: c, mini }: { chart: Chart; mini?: boolean }) {
  if (isEmpty(c)) return mini ? null : <p className="hm-dim">{c.empty ?? 'Belum ada data.'}</p>
  if (c.kind === 'line') return <Line points={c.points} mini={mini} />
  if (c.kind === 'columns') return <Columns points={c.points} unit={c.unit} mini={mini} />
  if (c.kind === 'duo') return mini ? null : <Duo points={c.points} />
  if (c.kind === 'progress')
    return (
      <div className="hm-prog">
        {!mini && (
          <p>
            <strong>{num.format(c.value)}</strong> dari {num.format(c.total)} {c.unit}
          </p>
        )}
        <div className="hm-track" aria-hidden="true">
          <i style={{ width: `${pct(c.value, c.total)}%` }} />
        </div>
        {!mini && c.note && <p className="hm-dim">{c.note}</p>}
      </div>
    )
  if (c.kind === 'status') {
    const rows = c.rows.map((r, i) => ({ ...r, i }))
    return (
      <div className="hm-stack">
        <div className="hm-stack__bar" aria-hidden="true">
          {rows.filter((r) => r.value > 0).map((r) => (
            <i key={r.label} className={`is-${r.i}`} style={{ flexGrow: r.value }} title={`${r.label}: ${r.value}`} />
          ))}
        </div>
        {!mini && (
          <ul>
            {rows.map((r) => (
              <li key={r.label} className={`is-${r.i}`}>
                {r.label} <b>{num.format(r.value)}</b>
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }
  if (mini) return null
  const max = Math.max(...c.rows.map((r) => r.value))
  return (
    <ul className={`hm-bars${c.tone === 'out' ? ' is-out' : ''}`}>
      {c.rows.map((r) => (
        <li key={r.label}>
          {r.href ? <a href={r.href}>{r.label}</a> : <span>{r.label}</span>}
          <b>{c.money ? rupiah(r.value) : num.format(r.value)}</b>
          <div className="hm-track" aria-hidden="true">
            <i style={{ width: `${pct(r.value, max)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
