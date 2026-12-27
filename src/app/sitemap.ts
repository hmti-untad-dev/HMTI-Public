import type { MetadataRoute } from 'next'

import { SITE_URL, mainPages, urlSafe } from '@/lib/agent-content'
import { getAlbums, getPrograms, getServices, getWorks } from '@/lib/data'

// Dibuat ulang paling lama tiap jam, jadi layanan, program, dan karya baru dari admin ikut masuk.
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, programs, works, albums, pages] = await Promise.all([getServices(), getPrograms(), getWorks(), getAlbums(), mainPages()])
  const now = new Date()
  const url = (path: string) => `${SITE_URL}${path === '/' ? '/' : path}`
  return [
    ...pages.map((p) => ({ url: url(p.path), lastModified: now, changeFrequency: 'weekly' as const, priority: p.path === '/' ? 1 : 0.7 })),
    ...services.filter((s) => s.active !== false && urlSafe(s.slug)).map((s) => ({ url: url(`/layanan/${s.slug}`), lastModified: new Date(s.updatedAt), priority: 0.5 })),
    ...programs.filter((p) => urlSafe(p.slug)).map((p) => ({ url: url(`/kegiatan/${p.slug}`), lastModified: new Date(p.updatedAt), priority: 0.6 })),
    ...works.filter((w) => urlSafe(w.slug)).map((w) => ({ url: url(`/riset/karya/${w.slug}`), lastModified: new Date(w.updatedAt), priority: 0.6 })),
    ...albums.docs.filter((a) => urlSafe(a.slug) && a.photos?.length).map((a) => ({ url: url(`/galeri/${a.slug}`), lastModified: new Date(a.updatedAt), priority: 0.4 })),
  ]
}
