import type { Metadata } from 'next'
import Link from '@/components/ui/AppLink'
import { notFound } from 'next/navigation'

import { Container } from '@/components/ui/Container'
import { Img } from '@/components/ui/Img'
import { PageHeader } from '@/components/ui/PageHeader'
import { RichText } from '@/components/ui/RichText'
import { SocialIcon } from '@/components/ui/SocialIcon'
import { getResearch, mediaOf } from '@/lib/data'
import { formatDateBy } from '@/lib/format'
import { categoryLabel, kindLabel } from '@/lib/research'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const item = await getResearch(slug)
  return item ? { title: item.title, description: item.summary, alternates: { canonical: `/riset/${item.slug}` } } : {}
}

export default async function ResearchDetailPage({ params }: Props) {
  const { slug } = await params
  const item = await getResearch(slug)
  if (!item) notFound()

  const date = formatDateBy(item.publishedAt, item.datePrecision)
  const file = mediaOf(item.file)
  const tags = item.tags?.split(',').map((t) => t.trim()).filter(Boolean) ?? []

  return (
    <>
      <PageHeader dither="kisi" eyebrow={[kindLabel(item.kind), categoryLabel(item.category)].filter(Boolean).join(' · ')} title={item.title}>
        {[item.authors, date].filter(Boolean).join(' · ')}
      </PageHeader>
      <Container className="py-12">
        {/* 38rem pada ukuran huruf isi kira-kira 70 karakter per baris. */}
        <article className="max-w-[38rem] space-y-8">
          {item.cover && <Img media={mediaOf(item.cover)} label={item.title} className="aspect-video w-full" variant="full" priority />}
          <p className="text-lg text-ink">{item.summary}</p>
          {item.content && <RichText data={item.content} />}

          {(file?.url || item.externalUrl || item.instagramUrl) && (
            <div className="flex flex-wrap gap-3 border-t border-line pt-6">
              {file?.url && (
                <a href={file.url} download className="inline-flex min-h-11 items-center bg-brand px-5 text-sm font-medium text-on-brand hover:bg-brand-strong">
                  Unduh dokumen
                </a>
              )}
              {item.instagramUrl && (
                <a href={item.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 border border-brand px-5 text-sm font-medium text-link hover:bg-brand-soft/50">
                  <SocialIcon platform="instagram" />
                  Lihat di Instagram
                </a>
              )}
              {item.externalUrl && (
                <a href={item.externalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center border border-brand px-5 text-sm font-medium text-link hover:bg-brand-soft/50">
                  Buka tautan sumber
                </a>
              )}
            </div>
          )}

          {tags.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Kata kunci">
              {tags.map((t) => (
                <li key={t} className="border border-line px-2.5 py-1 font-mono text-xs text-ink-muted">
                  {t}
                </li>
              ))}
            </ul>
          )}
          <Link href="/riset" className="inline-block text-sm text-link hover:underline">
            ← Semua riset
          </Link>
        </article>
      </Container>
    </>
  )
}
