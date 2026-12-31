import { yearOf } from './format'

type EditionLike = { id: number; startDate?: string | null; period?: number | { year?: number | null } | null; program?: number | { id: number; slug?: string | null } | null }

/** Tahun edisi di URL: tahun mulai (WITA), atau tahun periode bila tanggalnya belum diisi. */
const yearKey = (e: EditionLike) => yearOf(e.startDate) || (typeof e.period === 'object' && e.period?.year ? String(e.period.year) : String(e.id))

/**
 * Alamat tiap edisi, /kegiatan/[program]/[tahun]. Bila satu program punya beberapa edisi dalam setahun (mis. Algomatik
 * IX dan X pada 2023), yang terbaru memakai tahunnya saja dan yang lain memakai tahun-id, supaya tidak saling menutupi.
 */
export function editionHrefs(editions: EditionLike[]): Map<number, string> {
  const taken = new Set<string>()
  const hrefs = new Map<number, string>()
  const newestFirst = [...editions].sort((a, b) => (b.startDate ?? '').localeCompare(a.startDate ?? '') || b.id - a.id)
  for (const e of newestFirst) {
    const program = typeof e.program === 'object' ? e.program : null
    if (!program?.slug) continue
    const plain = `/kegiatan/${program.slug}/${yearKey(e)}`
    hrefs.set(e.id, taken.has(plain) ? `${plain}-${e.id}` : plain)
    taken.add(plain)
  }
  return hrefs
}
