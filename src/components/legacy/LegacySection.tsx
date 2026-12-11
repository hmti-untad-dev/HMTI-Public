import { getChairs, getQuotes, mediaOf } from '@/lib/data'
import { Section } from '../ui/Section'
import { ChairSlider } from './ChairSlider'
import { QuoteRotator } from './QuoteRotator'

/**
 * Jejak Kepemimpinan: slider Ketua Umum dari data keanggotaan (jabatan "ketua" tiap periode) dan kutipan tokoh
 * (Testimoni berjenis "Kutipan tokoh"). Dipakai di beranda dan halaman Tentang.
 */
export async function LegacySection({ id = 'jejak', tone }: { id?: string; tone?: 'default' | 'alt' }) {
  const [chairs, quotes] = await Promise.all([getChairs(), getQuotes()])
  if (chairs.length === 0 && quotes.length === 0) return null
  // Hanya ketua yang datanya sudah ada. Periode sebelum data pertama diringkas jadi satu kartu "sedang dihimpun",
  // bukan deretan kartu kosong.
  const known = chairs.map((c) => ({ id: c.id, name: c.name, year: c.year, cabinetName: c.cabinetName, photoUrl: c.photo?.sizes?.card?.url ?? c.photo?.url ?? null, focus: c.focus, poster: c.poster, current: c.current, empty: false }))
  const firstYear = known.length ? Math.min(...known.map((c) => c.year)) : 2027
  const gap =
    firstYear > 2014
      ? [{ id: -2014, name: 'Data ketua periode ini sedang dihimpun', year: 2014, yearLabel: firstYear - 1 > 2014 ? `2014–${firstYear - 1}` : '2014', cabinetName: null, photoUrl: null, poster: false, current: false, empty: true }]
      : []
  const slots = [...gap, ...known]
  return (
    <Section id={id} tone={tone} eyebrow="Sejak 2014" title="Jejak Kepemimpinan">
      <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-start [&>*]:min-w-0">
        <div>
          <ChairSlider chairs={slots} />
        </div>
        <QuoteRotator
          quotes={quotes.map((q) => {
            const photo = mediaOf(q.photo)
            return { id: q.id, quote: q.quote, name: q.authorName, role: q.authorRole ?? null, photoUrl: photo?.sizes?.thumbnail?.url ?? photo?.url ?? null }
          })}
        />
      </div>
    </Section>
  )
}
