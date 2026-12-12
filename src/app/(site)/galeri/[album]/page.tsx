import { notFound } from 'next/navigation'

import { Container } from '@/components/ui/Container'
import { Empty } from '@/components/ui/Empty'
import { Img } from '@/components/ui/Img'
import { PageHeader } from '@/components/ui/PageHeader'
import { getAlbum, mediaOf } from '@/lib/data'

export default async function AlbumPage({ params }: { params: Promise<{ album: string }> }) {
  const { album: slug } = await params
  const album = await getAlbum(slug)
  if (!album) notFound()

  const photos = album.photos ?? []
  return (
    <>
      <PageHeader eyebrow={`Galeri ${album.year}`} title={album.title} />
      <Container className="py-12">
        {photos.length === 0 ? (
          <Empty>Album ini belum berisi foto.</Empty>
        ) : (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {photos.map((p) => (
              <li key={p.id}>
                <Img media={mediaOf(p.image)} label={p.caption ?? album.title} className="aspect-square w-full" />
                {p.caption &&
                  (p.caption.length > 140 ? (
                    // Keterangan panjang (mis. daftar narasumber di poster) dipotong 3 baris agar grid tetap rapi; klik untuk membuka.
                    <details className="group mt-1 text-xs text-ink-muted">
                      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                        <span className="line-clamp-3 group-open:line-clamp-none">{p.caption}</span>
                        <span className="font-medium text-link group-open:hidden">Selengkapnya</span>
                      </summary>
                    </details>
                  ) : (
                    <p className="mt-1 text-xs text-ink-muted">{p.caption}</p>
                  ))}
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  )
}
