// Zona WITA (Palu): tanggal kegiatan diisi +08:00; tanpa ini server ber-zona UTC bisa menampilkan hari sebelumnya.
const dateFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Makassar' })

export function formatDate(value?: string | null) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date)
}

const monthFormatter = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Makassar' })
const yearFormatter = new Intl.DateTimeFormat('id-ID', { year: 'numeric', timeZone: 'Asia/Makassar' })

/** Tahun (WITA) dari sebuah tanggal, mis. "2026"; kosong bila tidak bertanggal. */
export const yearOf = (value?: string | null) => (formatDate(value) ? yearFormatter.format(new Date(value!)) : '')

/** Tanggal sesuai ketelitiannya: lengkap, "September 2026", atau "2026". */
export function formatDateBy(value?: string | null, precision?: 'hari' | 'bulan' | 'tahun' | null) {
  if (precision === 'tahun') return yearOf(value)
  if (precision === 'bulan' && formatDate(value)) return monthFormatter.format(new Date(value!))
  return formatDate(value)
}

/** Rentang tanggal ringkas: "11–12 November 2025", "28 Oktober – 2 November 2025", atau satu tanggal saja. */
export function formatDateRange(start?: string | null, end?: string | null) {
  const a = formatDate(start)
  const b = formatDate(end)
  if (!a || !b || a === b) return a || b
  const parts = (v: string) => Object.fromEntries(dateFormatter.formatToParts(new Date(v)).map((p) => [p.type, p.value]))
  const s = parts(start!)
  const e = parts(end!)
  if (s.year === e.year && s.month === e.month) return `${s.day}–${b}`
  return `${a} – ${b}`
}

/** 3 -> "03", untuk penomoran gaya editorial (mis. "Vol. 03 / 75"). */
export function pad(n: number, width = 2) {
  return String(n).padStart(width, '0')
}

export const POSITION_LABEL: Record<string, string> = {
  ketua: 'Ketua Umum',
  ketua1: 'Ketua I',
  ketua2: 'Ketua II',
  sekum: 'Sekretaris Umum',
  wasekum: 'Wakil Sekretaris Umum',
  bendum: 'Bendahara Umum',
  koordinator: 'Koordinator Departemen',
  anggota: 'Anggota',
  pembina: 'Pembina',
  pengawas: 'Badan Pengawas Organisasi',
}

type ProgramName = { name: string; shortName?: string | null }

/** Nama pendek proker dari relasi Payload; relasi yang belum dimuat (hanya id) dilewati. */
export const programNames = (programs?: (number | ProgramName)[] | null) => (programs ?? []).flatMap((p) => (typeof p === 'object' && p ? [p.shortName?.trim() || p.name] : []))

/**
 * Jabatan untuk tampilan: koordinator disebut bersama departemennya, mis. "Koordinator Humas", dan anggota yang
 * memegang proker disebut "PIC I-Fest".
 */
export function roleLabel(position: string, departmentName?: string | null, picOf: string[] = []) {
  if (position === 'anggota' && picOf.length) return `PIC ${new Intl.ListFormat('id-ID').format(picOf)}`
  if (position === 'koordinator' && departmentName) return `Koordinator ${departmentName}`
  return POSITION_LABEL[position] ?? position
}
