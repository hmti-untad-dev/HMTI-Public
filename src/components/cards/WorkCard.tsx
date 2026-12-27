import Link from '@/components/ui/AppLink'

import type { getWorks } from '@/lib/data'
import { mediaOf } from '@/lib/data'
import { statusLabel } from '@/lib/works'
import { Img } from '../ui/Img'

type Item = Awaited<ReturnType<typeof getWorks>>[number]

/** Kartu karya: sampul 16:10, nama, status (kata), mitra. Seluruh kartu menuju halaman detail. */
export function WorkCard({ item, as: Heading = 'h3' }: { item: Item; as?: 'h2' | 'h3' }) {
  return (
    <Link href={`/riset/karya/${item.slug}`} className="group flex h-full flex-col border border-line bg-surface hover:border-brand">
      <Img media={mediaOf(item.cover)} label={item.name} className="aspect-[16/10] w-full border-b border-line" />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-link">
          {statusLabel(item.status)}
          {item.statusNote && <span className="font-normal text-ink-muted"> · {item.statusNote}</span>}
        </p>
        <Heading className="mt-2 font-display text-lg font-semibold leading-snug group-hover:text-link">{item.name}</Heading>
        <p className="mt-2 text-sm text-ink-muted">{item.summary}</p>
        {item.partner && <p className="mt-auto pt-4 text-xs text-ink-muted">Bersama {item.partner}</p>}
      </div>
    </Link>
  )
}
