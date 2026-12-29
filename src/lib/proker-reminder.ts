import { type EditionDay, isStale } from './dashboard'

/** Isi email pengingat proker. Murni, tanpa database, supaya bisa diuji; pengirimannya di proker-reminder-send.ts. */
export type ReminderEdition = EditionDay & { title: string }

const STATUS: Record<string, string> = { rencana: 'Rencana', berjalan: 'Berjalan' }
const long = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const fmt = (day: string) => long.format(new Date(`${day}T00:00:00Z`))

/** Senin pada minggu yang memuat `day` (YYYY-MM-DD): penanda "sudah dikirim minggu ini". */
export function weekOf(day: string): string {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  return d.toISOString().slice(0, 10)
}

/** Email untuk proker yang tanggalnya lewat tetapi statusnya belum diubah; null bila tidak ada. */
export function buildReminder(editions: ReminderEdition[], today: string): { subject: string; text: string } | null {
  const late = editions
    .filter((e) => isStale(e, today))
    .map((e) => ({ ...e, last: (e.end ?? e.start)! }))
    .sort((a, b) => a.last.localeCompare(b.last))
  if (late.length === 0) return null
  return {
    subject: `[Situs HMTI] ${late.length} program kerja perlu diperbarui statusnya`,
    text: [
      'Halo pengurus,',
      '',
      'Tanggal program kerja berikut sudah lewat, tetapi statusnya di situs belum diubah:',
      '',
      ...late.map((e) => `- ${e.title}: berakhir ${fmt(e.last)}, masih "${STATUS[e.status ?? ''] ?? e.status}"`),
      '',
      'Buka panel admin, pilih Kegiatan > Edisi Kegiatan, lalu:',
      '- sudah terlaksana: ubah status ke Selesai',
      '- masih berlanjut: ubah status ke Berjalan dan perbarui tanggal selesainya',
      '- belum jadi: ubah status ke Ditunda',
      '',
      'Pengingat ini dikirim otomatis paling banyak sekali seminggu, dan berhenti sendiri setelah semua status diperbarui.',
    ].join('\n'),
  }
}
