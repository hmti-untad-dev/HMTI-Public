import { periodEnd } from './period-years'

/**
 * Satu kartu per periode dari `from` sampai `to`; periode tanpa data mendapat `chair: null` supaya tahunnya tetap
 * tampil, kecuali tahun yang masih termasuk masa jabatan sebelumnya. Data di luar rentang tetap disertakan.
 */
export function chairSlots<C extends { year: number }>(known: readonly C[], from: number, to: number): { year: number; chair: C | null }[] {
  const slots: { year: number; chair: C | null }[] = known.map((chair) => ({ year: chair.year, chair }))
  const have = new Set(known.flatMap((c) => [c.year, periodEnd(c.year)]))
  for (let year = from; year <= to; year++) if (!have.has(year)) slots.push({ year, chair: null })
  return slots.sort((a, b) => a.year - b.year)
}

/** Nama untuk dibandingkan: tanpa beda huruf besar, tanda baca, atau spasi ganda. */
const nameKey = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

export const sameName = (a: string, b: string) => nameKey(a) !== '' && nameKey(a) === nameKey(b)

/** Pesan milik Ketua Umum bernama `name` (yang pertama bila lebih dari satu). */
export const messageOf = <M extends { authorName: string }>(name: string, messages: readonly M[]): M | undefined => messages.find((m) => sameName(m.authorName, name))
