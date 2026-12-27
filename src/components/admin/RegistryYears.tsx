import { REGISTRY_GROUPS, type YearSummary } from '@/lib/member-registry'

const num = new Intl.NumberFormat('id-ID')

type Props = { years: YearSummary[]; current?: number; hrefFor: (year?: number) => string }

/** Batang bertumpuk per angkatan. Tiap batang adalah tautan: klik untuk menyaring, klik lagi untuk melepas. */
export function RegistryYears({ years, current, hrefFor }: Props) {
  const max = Math.max(1, ...years.map((y) => y.total))
  return (
    <figure className="hm-angkatan" data-filtered={current ? '' : undefined}>
      <figcaption>
        <b>Jumlah per angkatan</b>
        <span>Klik batang untuk melihat satu angkatan.</span>
      </figcaption>
      <ol>
        {years.map((y) => {
          const parts = REGISTRY_GROUPS.filter((g) => y[g.value] > 0)
          const on = y.angkatan === current
          return (
            <li key={y.angkatan}>
              <a
                href={hrefFor(on ? undefined : y.angkatan)}
                aria-current={on ? 'true' : undefined}
                aria-label={`Angkatan ${y.angkatan}: ${num.format(y.total)} orang${parts.length ? ` (${parts.map((g) => `${g.label} ${num.format(y[g.value])}`).join(', ')})` : ''}`}
              >
                <span className="hm-angkatan__plot">
                  <span className="hm-angkatan__n">{num.format(y.total)}</span>
                  <span className="hm-angkatan__bar" style={{ '--tinggi': y.total / max } as React.CSSProperties}>
                    {parts.map((g) => (
                      <i key={g.value} data-group={g.value} style={{ flexGrow: y[g.value] }} />
                    ))}
                  </span>
                </span>
                <span className="hm-angkatan__year">
                  <span>{String(y.angkatan).slice(0, 2)}</span>
                  {String(y.angkatan).slice(2)}
                </span>
                <span className="hm-angkatan__tip" aria-hidden="true">
                  <b>Angkatan {y.angkatan}</b>
                  {REGISTRY_GROUPS.map((g) => (
                    <span key={g.value}>
                      <i className="hm-kotak" data-group={g.value} />
                      {g.label}
                      <em>{num.format(y[g.value])}</em>
                    </span>
                  ))}
                </span>
              </a>
            </li>
          )
        })}
      </ol>
    </figure>
  )
}
