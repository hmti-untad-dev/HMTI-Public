import Link from '@/components/ui/AppLink'
import { periodYears } from '@/lib/period-years'

type Props = {
  years: number[]
  current?: number | null
  /** Pola URL, mis. (y) => `/kepengurusan?periode=${y}`. */
  hrefFor: (year: number) => string
  /** Tulisan di tombol; bawaan: masa jabatan periode, mis. "2014–2015". */
  textFor?: (year: number) => string
  label?: string
  className?: string
}

/** Pemilih tahun/periode berbasis link (tanpa JS, bisa dibagikan lewat URL). */
export function YearSelector({ years, current, hrefFor, textFor = periodYears, label = 'Periode', className = '' }: Props) {
  if (years.length === 0) return null
  return (
    <nav aria-label={label} className={`flex flex-wrap items-center gap-3 ${className}`}>
      <span className="text-xs font-semibold text-ink-muted">{label}</span>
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
          {textFor(year)}
        </Link>
      ))}
      </span>
    </nav>
  )
}
