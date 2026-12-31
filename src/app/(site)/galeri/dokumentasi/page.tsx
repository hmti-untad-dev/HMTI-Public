import type { Metadata } from 'next'
import Link from '@/components/ui/AppLink'

import { Container } from '@/components/ui/Container'
import { Empty } from '@/components/ui/Empty'
import { GalleryTabs } from '@/components/ui/GalleryTabs'
import { Img } from '@/components/ui/Img'
import { PageHeader } from '@/components/ui/PageHeader'
import { getDocumentedEditions, getEditionHrefs, mediaOf } from '@/lib/data'
import { formatDateRange } from '@/lib/format'

export const metadata: Metadata = { title: 'Dokumentasi kegiatan', description: 'Dokumentasi foto program kerja HMTI UNTAD per kegiatan.', alternates: { canonical: '/galeri/dokumentasi' } }

/** Dokumentasi per edisi kegiatan: sampul, tanggal, lalu tautan ke halaman kegiatan dan album fotonya. */
export default async function DocumentationPage() {
  const [editions, hrefs] = await Promise.all([getDocumentedEditions(), getEditionHrefs()])

  return (
    <>
      <PageHeader dither="cahaya" title="Dokumentasi kegiatan">
        <p>Foto dari program kerja HMTI UNTAD, dikelompokkan per kegiatan.</p>
      </PageHeader>
      <Container className="space-y-10 py-12">
        <GalleryTabs current="/galeri/dokumentasi" />
        {editions.length === 0 ? (
          <Empty>Belum ada dokumentasi kegiatan.</Empty>
        ) : (
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {editions.map((e, i) => {
              const program = typeof e.program === 'object' ? e.program : null
              const album = typeof e.album === 'object' ? e.album : null
              const cover = mediaOf(e.cover) ?? mediaOf(album?.cover)
              const href = hrefs.get(e.id) ?? null
              const date = formatDateRange(e.startDate, e.endDate)
              const photos = album?.photos?.length ?? 0
              return (
                <li key={e.id} className="flex flex-col">
                  <Link href={album ? `/galeri/${album.slug}` : (href ?? '/galeri')} className="group block">
                    <div className="cv-frame">
                      <Img media={cover} label={e.title} placeholder={e.title} className="aspect-video w-full" priority={i < 3} />
                    </div>
                    {program && <p className="mt-3 text-sm font-semibold text-link">{program.name}</p>}
                    <h2 className="mt-0.5 font-display text-xl font-bold group-hover:text-link">{e.title}</h2>
                  </Link>
                  <p className="mt-1 text-sm text-ink-muted">{[date, photos > 0 && `${photos} foto`].filter(Boolean).join(' · ')}</p>
                  <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
                    {album && (
                      <Link href={`/galeri/${album.slug}`} className="text-link hover:underline">
                        Album foto →
                      </Link>
                    )}
                    {href && (
                      <Link href={href} className="text-link hover:underline">
                        Halaman kegiatan →
                      </Link>
                    )}
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </Container>
    </>
  )
}
