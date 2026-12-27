import type { Metadata } from 'next'

import { PhotoGrid } from '@/components/gallery/PhotoGrid'
import { Container } from '@/components/ui/Container'
import { Empty } from '@/components/ui/Empty'
import { GalleryTabs } from '@/components/ui/GalleryTabs'
import { JsonLd } from '@/components/ui/JsonLd'
import { PageHeader } from '@/components/ui/PageHeader'
import { achievementMeta } from '@/lib/achievements'
import { getAchievements, mediaOf } from '@/lib/data'
import { toGalleryPhoto } from '@/lib/gallery'
import { itemListLd } from '@/lib/schema'

export const metadata: Metadata = {
  title: 'Prestasi',
  description: 'Prestasi mahasiswa Informatika Universitas Tadulako dan HMTI UNTAD di lomba tingkat kampus sampai internasional.',
  alternates: { canonical: '/galeri/prestasi' },
}

/** Galeri prestasi per tahun: yang punya foto bukti tampil sebagai foto, sisanya sebagai daftar di bawahnya. */
export default async function AchievementsPage() {
  const items = await getAchievements()
  const years = [...new Set(items.map((a) => a.year))]

  return (
    <>
      <PageHeader title="Prestasi">
        <p>Pencapaian HMTI UNTAD dan mahasiswa Informatika di berbagai lomba.</p>
      </PageHeader>
      <Container className="space-y-12 py-12">
        <GalleryTabs current="/galeri/prestasi" />
        {items.length === 0 ? (
          <Empty>Belum ada prestasi yang dicatat.</Empty>
        ) : (
          years.map((year) => {
            const ofYear = items.filter((a) => a.year === year)
            const photos = ofYear.flatMap((a) => {
              const media = mediaOf(a.proof)
              const photo = media?.mimeType?.startsWith('image/') ? toGalleryPhoto(a.id, media, { alt: a.title, title: a.title, caption: achievementMeta(a) }) : null
              return photo ? [{ ...photo, thumb: media?.sizes?.thumbnail?.url }] : []
            })
            const rest = ofYear.filter((a) => !photos.some((p) => p.id === a.id))
            return (
              <section key={year} aria-labelledby={`prestasi-${year}`} className="space-y-6">
                <h2 id={`prestasi-${year}`} className="font-display text-2xl font-bold">
                  {year}
                </h2>
                {photos.length > 0 && <PhotoGrid photos={photos} />}
                {rest.length > 0 && (
                  <ul className="divide-y divide-line border-y border-line">
                    {rest.map((a) => (
                      <li key={a.id} className="flex flex-col gap-x-6 py-3 sm:flex-row sm:items-baseline sm:justify-between">
                        <span className="font-semibold">{a.title}</span>
                        <span className="text-sm text-ink-muted">{achievementMeta(a)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )
          })
        )}
      </Container>
      {items.length > 0 && <JsonLd data={itemListLd('Prestasi HMTI UNTAD', items.map((a) => [a.title, achievementMeta(a), a.year].filter(Boolean).join(', ')))} />}
    </>
  )
}
