import Link from '@/components/ui/AppLink'

import type { getWorks } from '@/lib/data'
import { mediaOf } from '@/lib/data'
import { statusLabel } from '@/lib/works'
import { Img } from '../ui/Img'

type Item = Awaited<ReturnType<typeof getWorks>>[number]

/**
 * Kartu karya: sampul 16:10, nama, status (kata), mitra. Seluruh kartu menuju halaman detail.
 * `compact` (beranda): di HP jadi satu baris, gambar di kiri tanpa ringkasan.
 */
export function WorkCard({ item, as: Heading = 'h3', compact = false }: { item: Item; as?: 'h2' | 'h3'; compact?: boolean }) {
  return (
    <Link href={`/riset/karya/${item.slug}`} className={`group flex h-full border border-line bg-surface hover:border-brand ${compact ? 'sm:flex-col' : 'flex-col'}`}>
      <Img media={mediaOf(item.cover)} label={item.name} className={compact ? 'w-28 shrink-0 border-r border-line sm:aspect-[16/10] sm:w-full sm:border-b sm:border-r-0' : 'aspect-[16/10] w-full border-b border-line'} />
      <div className={`flex min-w-0 flex-1 flex-col ${compact ? 'p-4 sm:p-5' : 'p-5'}`}>
        <p className="text-xs font-semibold text-link">
          {statusLabel(item.status)}
          {item.statusNote && <span className="font-normal text-ink-muted"> · {item.statusNote}</span>}
        </p>
        <Heading className="mt-2 font-display text-lg font-semibold leading-snug group-hover:text-link">{item.name}</Heading>
        <p className={`mt-2 text-sm text-ink-muted ${compact ? 'hidden sm:block' : ''}`}>{item.summary}</p>
        {item.partner && <p className={`mt-auto text-xs text-ink-muted ${compact ? 'pt-2 sm:pt-4' : 'pt-4'}`}>Bersama {item.partner}</p>}
      </div>
    </Link>
  )
}
