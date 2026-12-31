import type { Metadata } from 'next'

import { AlbumCard } from '@/components/cards/AlbumCard'
import { Container } from '@/components/ui/Container'
import { Empty } from '@/components/ui/Empty'
import { GalleryTabs } from '@/components/ui/GalleryTabs'
import { PageHeader } from '@/components/ui/PageHeader'
import { YearSelector } from '@/components/ui/YearSelector'
import { PolaroidCarousel } from '@/components/ui/PolaroidCarousel'
import { toGalleryPhoto } from '@/lib/gallery'
import { getAlbums, getBestPhotos, mediaOf } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Galeri',
  description: 'Album foto kegiatan HMTI UNTAD per tahun, dari festival sampai pengabdian masyarakat.',
  alternates: { canonical: '/galeri' },
}

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ tahun?: string }> }) {
  const { tahun } = await searchParams
  const [all, bestPhotos] = await Promise.all([getAlbums(), getBestPhotos()])
  const years = [...new Set([...all.docs.map((a) => a.year), ...bestPhotos.map((p) => p.year)])].sort((a, b) => b - a)
  const year = years.includes(Number(tahun)) ? Number(tahun) : years[0]
  const albums = all.docs.filter((a) => a.year === year)
  const best = albums.filter((a) => a.bestOfYear)
  // Maksimal 7 dijaga di admin; slice di sini sebagai pengaman bila data masuk lewat jalur lain.
  const polaroids = bestPhotos
    .filter((p) => p.year === year)
    .slice(0, 7)
    .map((p) => {
      const m = mediaOf(p.image)
      return { id: p.id, caption: p.caption, photo: toGalleryPhoto(p.id, m, { alt: p.caption, caption: p.caption }) }
    })

  return (
    <>
      <PageHeader dither="cahaya" title="Galeri" />
      <Container className="space-y-12 py-12">
        <GalleryTabs current="/galeri" />
        <YearSelector years={years} current={year} hrefFor={(y) => `/galeri?tahun=${y}`} textFor={String} label="Tahun" />

        {polaroids.length > 0 && (
          <section aria-labelledby="best-of">
            <h2 id="best-of" className="mb-2 font-display text-2xl font-bold">
              The Best of {year}
            </h2>
            <PolaroidCarousel photos={polaroids} label={`The Best of ${year}`} />
          </section>
        )}

        {albums.length === 0 ? (
          polaroids.length === 0 && <Empty>Belum ada album.</Empty>
        ) : (
          <>
            {polaroids.length === 0 && best.length > 0 && (
              <section>
                <h2 className="mb-4 font-display text-2xl font-bold">The Best of {year}</h2>
                <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {best.map((a) => (
                    <li key={a.id}>
                      <AlbumCard album={a} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section>
              <h2 className="mb-4 font-display text-2xl font-bold">Semua album {year}</h2>
              <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {albums.map((a, i) => (
                  <li key={a.id}>
                    <AlbumCard album={a} className="aspect-square" priority={polaroids.length === 0 && i < 4} />
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </Container>
    </>
  )
}
