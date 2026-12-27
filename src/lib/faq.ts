/** Topik FAQ: pilihan di admin sekaligus tombol saring di /layanan, urut sesuai tampilan. */
export const FAQ_TOPICS = [
  { value: 'jasa', label: 'Jasa' },
  { value: 'kerja-sama', label: 'Kerja sama dan surat' },
  { value: 'peminjaman', label: 'Peminjaman dan pelacakan' },
  { value: 'himpunan', label: 'Tentang himpunan' },
] as const

type HasTopic = { topic?: string | null }

/** Kelompokkan menurut urutan FAQ_TOPICS; yang belum bertopik masuk "Tentang himpunan". Topik kosong dibuang. */
export function groupFaqs<T extends HasTopic>(faqs: readonly T[]) {
  const known = new Set<string>(FAQ_TOPICS.map((t) => t.value))
  const topicOf = (f: T) => (f.topic && known.has(f.topic) ? f.topic : 'himpunan')
  return FAQ_TOPICS.map((t) => ({ ...t, items: faqs.filter((f) => topicOf(f) === t.value) })).filter((g) => g.items.length > 0)
}

/** FAQ yang dicentang tampil di halaman layanan tertentu. */
export const faqsForService = <T extends { services?: (number | { id: number })[] | null }>(faqs: readonly T[], serviceId: number): T[] =>
  faqs.filter((f) => f.services?.some((s) => (typeof s === 'object' ? s.id : s) === serviceId))
