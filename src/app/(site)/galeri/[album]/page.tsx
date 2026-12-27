import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PhotoGrid } from '@/components/gallery/PhotoGrid'
import Link from '@/components/ui/AppLink'
import { Container } from '@/components/ui/Container'
import { Empty } from '@/components/ui/Empty'
import { PageHeader } from '@/components/ui/PageHeader'
import { getAlbum, getAlbumEdition, mediaOf } from '@/lib/data'
import { toGalleryPhoto } from '@/lib/gallery'

export async function generateMetadata({ params }: { params: Promise<{ album: string }> }): Promise<Metadata> {
  const album = await getAlbum((await params).album)
  if (!album) return {}
  const cover = mediaOf(album.cover)?.url
  return {
    title: `Foto ${album.title}`,
    description: `Album foto ${album.title}, dokumentasi kegiatan HMTI UNTAD tahun ${album.year}.`,
    alternates: { canonical: `/galeri/${album.slug}` },
    ...(cover && { openGraph: { images: [cover] } }),
  }
}

export default async function AlbumPage({ params }: { params: Promise<{ album: string }> }) {
  const { album: slug } = await params
  const album = await getAlbum(slug)
  if (!album) notFound()

  const photos = (album.photos ?? []).flatMap((p, i) => {
    const media = mediaOf(p.image)
    const photo = toGalleryPhoto(p.id ?? i, media, { alt: p.caption ?? album.title, caption: p.caption })
    return photo ? [{ ...photo, thumb: media?.sizes?.thumbnail?.url }] : []
  })
  const edition = await getAlbumEdition(album.id)
  const program = edition && typeof edition.program === 'object' ? edition.program : null
  const editionYear = edition?.startDate ? new Date(edition.startDate).getFullYear() : null
  return (
    <>
      <PageHeader eyebrow={`Galeri ${album.year}`} title={album.title}>
        {program && editionYear && (
          <Link href={`/kegiatan/${program.slug}/${editionYear}`} className="font-medium text-link hover:underline">
            Baca cerita kegiatannya →
          </Link>
        )}
      </PageHeader>
      <Container className="py-12">
        {photos.length === 0 ? (
          <Empty>Album ini belum berisi foto.</Empty>
        ) : (
          <PhotoGrid photos={photos} />
        )}
      </Container>
    </>
  )
}
