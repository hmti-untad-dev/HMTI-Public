import Link from '@/components/ui/AppLink'
import { QuoteCard } from '@/components/ui/QuoteCard'
import { getEditionHrefs, getTestimonials } from '@/lib/data'
import type { Testimonial } from '@/payload-types'
import { Empty } from '../ui/Empty'

/** Tautan ke edisi kegiatan asal kutipan, bila kutipan ditautkan ke edisi. */
function contextOf(t: Testimonial, hrefs: Map<number, string>) {
  const e = typeof t.edition === 'object' ? t.edition : null
  const href = e && hrefs.get(e.id)
  return href ? { href, label: e.title } : null
}

export async function Testimonials({ limit = 3, compact = false }: { limit?: number; compact?: boolean } = {}) {
  const [all, hrefs] = await Promise.all([getTestimonials(), getEditionHrefs()])
  const items = all.slice(0, limit)
  return (
    <div>
      <h2 className="mb-6 font-display text-2xl font-bold sm:text-3xl">Kata mereka</h2>
      {items.length === 0 ? (
        <Empty>Belum ada testimoni.</Empty>
      ) : (
        <ul className="grid gap-3">
          {items.map((t, i) => (
            <li key={t.id}>
              <QuoteCard quote={t} size={i === 0 && !compact ? 'lg' : 'md'} context={contextOf(t, hrefs)} />
            </li>
          ))}
        </ul>
      )}
      {compact && all.length > limit && (
        <Link href="/kegiatan" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-link hover:underline">
          Testimoni lainnya →
        </Link>
      )}
    </div>
  )
}
