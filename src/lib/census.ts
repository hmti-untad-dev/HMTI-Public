/** Hasil sensus peminatan: hanya angka agregat, tanpa data per orang. */
export type Interest = { name: string; count: number }
export type Cohort = { year: number; count: number }

/** Bidang minat dari pemilih terbanyak; jumlah sama diurut menurut nama. */
export const sortInterests = <T extends Interest>(list: readonly T[]): T[] =>
  [...list].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'id'))

/** Angkatan dengan responden terbanyak, untuk keterangan di bawah grafik. */
export const topCohort = <T extends Cohort>(list: readonly T[]): T | null =>
  list.reduce<T | null>((best, c) => (!best || c.count > best.count ? c : best), null)

/** Validasi Payload: jumlah per bidang/angkatan tidak negatif dan tidak melebihi jumlah responden. */
export function countError(count: unknown, respondents: unknown): true | string {
  if (typeof count !== 'number') return true
  if (count < 0) return 'Tidak boleh negatif.'
  if (typeof respondents === 'number' && count > respondents) return `Tidak boleh melebihi jumlah responden (${respondents}).`
  return true
}

/** `list` sudah urut tahun menurun. Tanpa tahun: sensus terbaru; tahun tanpa sensus: null. */
export const pickCensus = <T extends { year: number }>(list: readonly T[], year?: string): T | null =>
  (year ? list.find((c) => String(c.year) === year) : list[0]) ?? null
