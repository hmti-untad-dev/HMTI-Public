import Link from '@/components/ui/AppLink'
import { SocialIcon } from '@/components/ui/SocialIcon'
import { formatDate } from '@/lib/format'
import type { Digest } from '@/payload-types'

export function DigestCard({ item }: { item: Digest }) {
  const research = typeof item.research === 'object' && item.research?._status === 'published' ? item.research : null
  return (
    <article className="flex h-full flex-col border border-line bg-surface p-5">
      <p className="text-xs text-ink-muted">{formatDate(item.date)}</p>
      <h4 className="mt-2 font-display font-semibold leading-snug">{item.title}</h4>
      {research && (
        <Link href={`/riset/${research.slug}`} className="mt-2 inline-flex min-h-11 items-center text-sm text-link hover:underline">
          Baca risetnya
        </Link>
      )}
      <div className="mt-auto pt-4">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Lihat di Instagram: ${item.title}`}
          className="inline-flex min-h-11 items-center gap-2 border border-line px-4 text-sm font-medium text-link hover:border-brand"
        >
          <SocialIcon platform="instagram" />
          Lihat di Instagram
        </a>
      </div>
    </article>
  )
}
