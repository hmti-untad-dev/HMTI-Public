import Link from '@/components/ui/AppLink'

type Props = {
  years: number[]
  current?: number | null
  /** Pola URL, mis. (y) => `/kepengurusan?periode=${y}`. */
  hrefFor: (year: number) => string
  label?: string
  className?: string
}

/** Pemilih tahun/periode berbasis link (tanpa JS, bisa dibagikan lewat URL). */
export function YearSelector({ years, current, hrefFor, label = 'Periode', className = '' }: Props) {
  if (years.length === 0) return null
  return (
    <nav aria-label={label} className={`flex flex-wrap items-center gap-3 ${className}`}>
      <span className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-ink-muted">{label}</span>
      <span className="flex flex-wrap">
      {years.map((year) => (
        <Link
          key={year}
          href={hrefFor(year)}
          aria-current={year === current ? 'page' : undefined}
          className={`-ml-px rounded-control border px-4 py-2 font-mono text-sm first:ml-0 ${
            year === current ? 'relative z-10 border-brand bg-brand text-on-brand' : 'border-line text-ink hover:border-brand'
          }`}
        >
          {year}
        </Link>
      ))}
      </span>
    </nav>
  )
}
