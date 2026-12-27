/**
 * Satu kartu per periode dari `from` sampai `to`; periode tanpa data mendapat `chair: null` supaya tahunnya tetap
 * tampil. Data di luar rentang tetap disertakan.
 */
export function chairSlots<C extends { year: number }>(known: readonly C[], from: number, to: number): { year: number; chair: C | null }[] {
  const slots: { year: number; chair: C | null }[] = known.map((chair) => ({ year: chair.year, chair }))
  const have = new Set(known.map((c) => c.year))
  for (let year = from; year <= to; year++) if (!have.has(year)) slots.push({ year, chair: null })
  return slots.sort((a, b) => a.year - b.year)
}
