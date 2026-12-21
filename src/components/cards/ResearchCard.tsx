import Link from '@/components/ui/AppLink'

import type { getResearches } from '@/lib/data'
import { mediaOf } from '@/lib/data'
import { formatDateBy } from '@/lib/format'
import { categoryLabel, kindLabel } from '@/lib/research'
import { Img } from '../ui/Img'

type Item = Awaited<ReturnType<typeof getResearches>>[number]

/** Kartu riset. Tanpa gambar sampul, kartunya cukup teks (tidak memakai ubin pengganti). */
export function ResearchCard({ item }: { item: Item }) {
  const cover = mediaOf(item.cover)
  const date = formatDateBy(item.publishedAt, item.datePrecision)
  return (
    <Link href={`/riset/${item.slug}`} className="group flex h-full flex-col border border-line bg-surface p-5 hover:border-brand">
      {cover && <Img media={cover} label={item.title} className="mb-4 aspect-video w-full" />}
      <p className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <span className="text-link">{categoryLabel(item.category)}</span>
        <span className="border border-line px-2 py-0.5 text-ink-muted">{kindLabel(item.kind)}</span>
      </p>
      <h3 className="mt-3 font-display text-lg font-semibold leading-snug group-hover:text-link">{item.title}</h3>
      <p className="mt-2 text-sm text-ink-muted">{item.summary}</p>
      <p className="mt-auto pt-4 text-xs text-ink-muted">{[item.authors, date].filter(Boolean).join(' · ')}</p>
    </Link>
  )
}
