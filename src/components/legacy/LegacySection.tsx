import { chairSlots, messageOf } from '@/lib/chairs'
import { getActivePeriod, getChairMessages, getChairs, getQuotes, mediaOf } from '@/lib/data'
import { photoSize, photoSources } from '@/lib/photo-sources'
import { DitherField } from '../ui/DitherField'
import { Section } from '../ui/Section'
import { ChairSlider } from './ChairSlider'
import { QuoteRotator } from './QuoteRotator'

/** Kepengurusan pertama himpunan (SK Dekan, 26 Agustus 2014). */
const FIRST_YEAR = 2014

/**
 * Jejak Kepemimpinan: slider Ketua Umum dari data keanggotaan (jabatan "ketua" tiap periode) dan kutipan tokoh
 * (Testimoni berjenis "Kutipan tokoh"). Pesan Ketua Umum (berjenis "Pesan Ketua Umum") menempel ke kartunya. Dipakai di beranda dan halaman Tentang.
 */
export async function LegacySection({ id = 'jejak', tone, dither = false }: { id?: string; tone?: 'default' | 'alt'; dither?: boolean }) {
  const [chairs, quotes, messages, period] = await Promise.all([getChairs(), getQuotes(), getChairMessages(), getActivePeriod()])
  if (chairs.length === 0 && quotes.length === 0) return null
  // Semua periode sejak 2014 tampil; yang ketuanya belum tercatat mendapat ubin piksel, bukan disembunyikan.
  const known = chairs.map((c) => {
    const message = messageOf(c.name, messages)
    // Foto yang dikirim bersama pesan dipakai bila data kepengurusannya belum punya foto.
    const photo = c.photo ?? mediaOf(message?.photo)
    return { id: c.id, name: c.name, year: c.year, cabinetName: c.cabinetName, photoUrl: photo?.sizes?.card?.url ?? photo?.url ?? null, sources: photoSources(photo), size: photoSize(photo), focus: c.photo ? c.focus : null, poster: c.poster, current: c.current, empty: false, message: message?.quote.trim() || null }
  })
  const slots = chairSlots(known, FIRST_YEAR, period?.year ?? FIRST_YEAR).map(
    ({ year, chair }) => chair ?? { id: -year, name: 'Arsip sedang dilengkapi', year, cabinetName: null, photoUrl: null, poster: false, current: false, empty: true, message: null },
  )
  return (
    <Section id={id} tone={tone} eyebrow="Sejak 2014" title="Jejak Kepemimpinan" backdrop={dither && <DitherField shape="larut" className="inset-x-0 top-0 h-32" />}>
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
