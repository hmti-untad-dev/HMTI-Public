import { cache } from 'react'
import type { Program } from '@/payload-types'
import { dayKey } from './activity-core'
import { getClient } from './data'

/** Satu baris papan kabar di hero: tanggal pendek, judul, dan status (H-7, BERJALAN, BERITA, ...). */
export type BoardRow = { date: string; title: string; status: string; href: string; label: string }

const BULAN = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES']
const short = (key: string) => `${key.slice(8, 10)} ${BULAN[Number(key.slice(5, 7)) - 1]}`
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000)

/** Judul papan: tanpa penanda data contoh, tanpa tahun di ujung (tanggal sudah tampil), huruf kapital. */
function clean(title: string) {
  return title
    .replace(/\s*\((contoh|menyusul)[^)]*\)/gi, '')
    .replace(/\s+20\d\d$/, '')
    .trim()
    .toUpperCase()
}

function countdown(diff: number) {
  if (diff <= 0) return 'HARI INI'
  if (diff === 1) return 'BESOK'
  return `H-${diff}`
}

/**
 * Isi papan split-flap di hero, diambil dari admin: kegiatan yang sedang berjalan atau akan datang,
 * hari penting berikutnya, lalu berita terbaru sebagai pengisi. Maksimal 6 baris (2 halaman x 3).
 */
export const getBoardRows = cache(async (): Promise<BoardRow[]> => {
  const payload = await getClient()
  const today = dayKey(new Date())
  const [editions, days, articles] = await Promise.all([
    payload.find({
      collection: 'editions',
      where: { status: { in: ['rencana', 'berjalan'] } },
      sort: 'startDate',
      limit: 50,
      depth: 1,
      pagination: false,
    }),
    payload.find({ collection: 'special-days', limit: 100, depth: 0, pagination: false }),
    payload.find({ collection: 'articles', where: { _status: { equals: 'published' } }, sort: '-publishedAt', limit: 4, depth: 0 }),
  ])

  const events: (BoardRow & { sort: string })[] = []
  for (const e of editions.docs) {
    if (!e.startDate) continue
    const start = dayKey(e.startDate)
    const end = e.endDate ? dayKey(e.endDate) : start
    if (end < today) continue
    const program = typeof e.program === 'object' ? (e.program as Program) : null
    const running = start <= today
    events.push({
      sort: running ? today : start,
      date: short(running ? today : start),
      title: clean(e.title),
      status: running ? 'BERJALAN' : countdown(daysBetween(today, start)),
      href: program ? `/kegiatan/${program.slug}/${start.slice(0, 4)}` : '/kegiatan',
      label: 'Kegiatan',
    })
  }
  for (const d of days.docs) {
    const key = dayKey(d.date)
    let next = key
    if (d.recurring) {
      next = `${today.slice(0, 4)}${key.slice(4)}`
      if (next < today) next = `${Number(today.slice(0, 4)) + 1}${key.slice(4)}`
    }
    if (next < today) continue
    events.push({ sort: next, date: short(next), title: clean(d.title), status: countdown(daysBetween(today, next)), href: d.link || '/tentang', label: 'Hari penting' })
  }
  events.sort((a, b) => a.sort.localeCompare(b.sort))

  const rows: BoardRow[] = events.slice(0, 4).map(({ sort: _s, ...r }) => r)
  for (const a of articles.docs) {
    if (rows.length >= 6) break
    if (!a.publishedAt) continue
    rows.push({ date: short(dayKey(a.publishedAt)), title: clean(a.title), status: 'BERITA', href: `/berita/${a.slug}`, label: 'Berita' })
  }
  return rows
})
