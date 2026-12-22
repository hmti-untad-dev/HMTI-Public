import type { MetadataRoute } from 'next'

import { SITE_URL, mainPages, urlSafe } from '@/lib/agent-content'
import { getPrograms, getServices } from '@/lib/data'

// Dibuat ulang paling lama tiap jam, jadi layanan dan program baru dari admin ikut masuk.
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, programs, pages] = await Promise.all([getServices(), getPrograms(), mainPages()])
  const now = new Date()
  const url = (path: string) => `${SITE_URL}${path === '/' ? '/' : path}`
  return [
    ...pages.map((p) => ({ url: url(p.path), lastModified: now, changeFrequency: 'weekly' as const, priority: p.path === '/' ? 1 : 0.7 })),
    ...services.filter((s) => s.active !== false && urlSafe(s.slug)).map((s) => ({ url: url(`/layanan/${s.slug}`), lastModified: new Date(s.updatedAt), priority: 0.5 })),
    ...programs.filter((p) => urlSafe(p.slug)).map((p) => ({ url: url(`/kegiatan/${p.slug}`), lastModified: new Date(p.updatedAt), priority: 0.6 })),
  ]
}
