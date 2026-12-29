/**
 * Periode yang menjabat lebih dari satu tahun kalender: tahun mulai -> tahun akhir. Ketua Umum pertama (SK 26 Agustus
 * 2014) menjabat sampai Mubes 20 Desember 2015; SK kepengurusan berikutnya terbit 8 Januari 2016.
 */
const END_YEAR: Record<number, number> = { 2014: 2015 }

export const periodEnd = (year: number) => END_YEAR[year] ?? year

/** 2014 -> "2014–2015", 2016 -> "2016". */
export const periodYears = (year: number) => (periodEnd(year) === year ? String(year) : `${year}–${periodEnd(year)}`)
