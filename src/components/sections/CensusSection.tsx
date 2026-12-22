import { Container } from '@/components/ui/Container'
import { sortInterests, topCohort } from '@/lib/census'
import type { Census } from '@/payload-types'

/**
 * Bagian "Minat mahasiswa" di halaman Riset: grafik batang minat, kendala belajar, dan keterangan responden.
 * Panjang batang dihitung dari jumlah responden (bukan nilai terbesar), jadi lajur penuh = semua responden memilih.
 */
export function CensusSection({ census }: { census: Census }) {
  const interests = sortInterests(census.interests ?? [])
  const obstacles = census.obstacles ?? []
  const top = topCohort(census.cohorts ?? [])
  const n = census.respondents
  const caption = [
    `${n} responden${top && top.count < n ? `, ${top.count} di antaranya angkatan ${top.year}` : ''}`,
    census.period && `pengisian ${census.period}`,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <section id="minat-mahasiswa" aria-labelledby="minat-mahasiswa-judul" className="census scroll-mt-28 border-t border-line">
      <Container className="py-12">
        <h2 id="minat-mahasiswa-judul" className="font-display text-2xl font-bold">
          Minat mahasiswa
        </h2>
        <p className="mt-1 max-w-prose text-ink-muted">
          Hasil sensus peminatan RINOYA {census.year}, dipakai sebagai dasar pemilihan topik riset dan pembinaan.
        </p>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <figure>
            <figcaption className="font-display text-lg font-semibold">Bidang minat</figcaption>
            <ol className="mt-4 space-y-3">
              {interests.map((i) => (
                <li
                  key={i.id ?? i.name}
                  className="census-row grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-3 sm:grid-cols-[minmax(0,14rem)_1fr]"
                  title={`${i.name}: ${i.count} dari ${n} responden`}
                >
                  <span className="text-sm">{i.name}</span>
                  <span className="flex items-center gap-2">
                    <span className="relative block h-3 flex-1 bg-surface-alt" aria-hidden="true">
                      <span className="census-bar absolute inset-y-0 left-0" style={{ width: `${Math.min(100, (i.count / n) * 100)}%` }} />
                    </span>
                    <span className="w-6 text-right text-sm tabular-nums">
                      {i.count}
                      <span className="sr-only"> dari {n} responden</span>
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-ink-muted">{caption}</p>
            {census.note && <p className="mt-1 text-xs text-ink-muted">{census.note}</p>}

            <details className="mt-3 text-sm">
              <summary className="cursor-pointer text-ink-muted hover:text-ink">Lihat sebagai tabel</summary>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="text-ink-muted">
                    <tr>
                      <th className="py-1 pr-3 font-medium">Bidang</th>
                      <th className="py-1 font-medium">Pemilih (dari {n})</th>
                    </tr>
                  </thead>
                  <tbody>
                    {interests.map((i) => (
                      <tr key={i.id ?? i.name} className="border-t border-line">
                        <td className="py-1 pr-3">{i.name}</td>
                        <td className="py-1">{i.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </figure>

          {obstacles.length > 0 && (
            <div>
              <h3 className="font-display text-lg font-semibold">Kendala belajar</h3>
              <p className="mt-1 text-xs text-ink-muted">Urut dari yang paling banyak disebut responden.</p>
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">
                {obstacles.map((o) => (
                  <li key={o.id ?? o.text}>{o.text}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </Container>
    </section>
  )
}
