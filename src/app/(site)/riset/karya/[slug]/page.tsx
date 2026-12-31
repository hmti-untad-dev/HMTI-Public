import type { Metadata } from 'next'
import Link from '@/components/ui/AppLink'
import { notFound } from 'next/navigation'

import { WorkCard } from '@/components/cards/WorkCard'
import { Container } from '@/components/ui/Container'
import { Img } from '@/components/ui/Img'
import { JsonLd } from '@/components/ui/JsonLd'
import { PageHeader } from '@/components/ui/PageHeader'
import { SITE_URL } from '@/lib/agent-content'
import { workLd } from '@/lib/schema'
import { getWork, getWorks, mediaOf } from '@/lib/data'
import { formatDate } from '@/lib/format'
import { otherWorks, statusLabel } from '@/lib/works'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = await getWork((await params).slug)
  if (!work) return {}
  const cover = mediaOf(work.cover)
  return { title: work.name, description: work.summary, alternates: { canonical: `/riset/karya/${work.slug}` }, openGraph: cover?.url ? { images: [cover.url] } : undefined }
}

export default async function WorkPage({ params }: Props) {
  const work = await getWork((await params).slug)
  if (!work) notFound()

  const others = otherWorks(await getWorks(), work.id)
  const paragraphs = (work.description ?? '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
  const gallery = (work.gallery ?? []).filter((g) => mediaOf(g.image))
  const released = formatDate(work.releasedAt)
  const status = [statusLabel(work.status), work.statusNote, released && `Rilis ${released}`].filter(Boolean).join(' · ')

  return (
    <>
      <JsonLd data={workLd({ ...work, image: mediaOf(work.cover)?.url }, SITE_URL)} />
      <PageHeader dither="kisi" eyebrow="Karya RINOYA" title={work.name}>
        <p>{work.summary}</p>
        <p className="mt-3 text-base">
          <span className="font-semibold text-ink">{status}</span>
          <br />
          Dikembangkan oleh Departemen RINOYA{work.partner ? ` bersama ${work.partner}` : ''}.
        </p>
        {work.url && (
          <a href={work.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center bg-brand px-5 text-sm font-medium text-on-brand hover:bg-brand-strong">
            Buka situs ↗
          </a>
        )}
      </PageHeader>

      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {/* Tangkapan layar ditampilkan utuh (rasio aslinya beragam), tidak dipotong. */}
          <Img media={mediaOf(work.cover)} label={work.name} className="h-auto w-full self-start border border-line" variant="full" priority />
          <div className="max-w-[38rem] space-y-4">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {work.achievements && work.achievements.length > 0 && (
              <section aria-labelledby="prestasi-karya" className="border-t border-line pt-6">
                <h2 id="prestasi-karya" className="font-display text-xl font-bold">
                  Prestasi
                </h2>
                <ul className="mt-3 list-disc space-y-1.5 pl-5">
                  {work.achievements.map((a, i) => (
                    <li key={a.id ?? i}>{a.text}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </Container>

      {gallery.length > 0 && (
        <section aria-labelledby="galeri-karya" className="border-t border-line bg-surface-alt py-12">
          <Container>
            <h2 id="galeri-karya" className="mb-6 font-display text-2xl font-bold">
              Dokumentasi
            </h2>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {gallery.map((g, i) => {
                const media = mediaOf(g.image)
                return (
                  <li key={g.id ?? i}>
                    <figure>
                      <a href={media?.url ?? undefined} target="_blank" rel="noopener" aria-label={`Buka foto ukuran penuh${g.caption ? `: ${g.caption}` : ''}`}>
                        <Img media={media} label={g.caption ?? work.name} className="aspect-[4/3] w-full" />
                      </a>
                      {g.caption && <figcaption className="mt-1.5 text-xs text-ink-muted">{g.caption}</figcaption>}
                    </figure>
                  </li>
                )
              })}
            </ul>
          </Container>
        </section>
      )}

      {others.length > 0 && (
        <section aria-labelledby="karya-lain" className="border-t border-line py-12">
          <Container>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <h2 id="karya-lain" className="font-display text-2xl font-bold">
                Karya lain
              </h2>
              <Link href="/riset/karya" className="text-sm text-link hover:underline">
                Semua karya →
              </Link>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((w) => (
                <li key={w.id}>
                  <WorkCard item={w} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  )
}
