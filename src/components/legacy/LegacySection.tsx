import { chairSlots } from '@/lib/chairs'
import { getActivePeriod, getChairs, getQuotes, mediaOf } from '@/lib/data'
import { photoSize, photoSources } from '@/lib/photo-sources'
import { Section } from '../ui/Section'
import { ChairSlider } from './ChairSlider'
import { QuoteRotator } from './QuoteRotator'

/** Kepengurusan pertama himpunan (SK Dekan, 26 Agustus 2014). */
const FIRST_YEAR = 2014

/**
 * Jejak Kepemimpinan: slider Ketua Umum dari data keanggotaan (jabatan "ketua" tiap periode) dan kutipan tokoh
 * (Testimoni berjenis "Kutipan tokoh"). Dipakai di beranda dan halaman Tentang.
 */
export async function LegacySection({ id = 'jejak', tone }: { id?: string; tone?: 'default' | 'alt' }) {
  const [chairs, quotes, period] = await Promise.all([getChairs(), getQuotes(), getActivePeriod()])
  if (chairs.length === 0 && quotes.length === 0) return null
  // Semua periode sejak 2014 tampil; yang ketuanya belum tercatat mendapat ubin piksel, bukan disembunyikan.
  const known = chairs.map((c) => ({ id: c.id, name: c.name, year: c.year, cabinetName: c.cabinetName, photoUrl: c.photo?.sizes?.card?.url ?? c.photo?.url ?? null, sources: photoSources(c.photo), size: photoSize(c.photo), focus: c.focus, poster: c.poster, current: c.current, empty: false }))
  const slots = chairSlots(known, FIRST_YEAR, period?.year ?? FIRST_YEAR).map(
    ({ year, chair }) => chair ?? { id: -year, name: 'Arsip sedang dilengkapi', year, cabinetName: null, photoUrl: null, poster: false, current: false, empty: true },
  )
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
