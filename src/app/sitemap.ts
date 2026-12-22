import type { MetadataRoute } from 'next'

import { MAIN_PAGES, SITE_URL } from '@/lib/agent-content'
import { getPrograms, getServices } from '@/lib/data'

// Dibuat ulang paling lama tiap jam, jadi layanan dan program baru dari admin ikut masuk.
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, programs] = await Promise.all([getServices(), getPrograms()])
  const now = new Date()
  const url = (path: string) => `${SITE_URL}${path === '/' ? '/' : path}`
  return [
    ...MAIN_PAGES.map((p) => ({ url: url(p.path), lastModified: now, changeFrequency: 'weekly' as const, priority: p.path === '/' ? 1 : 0.7 })),
    ...services.filter((s) => s.active !== false).map((s) => ({ url: url(`/layanan/${s.slug}`), lastModified: new Date(s.updatedAt), priority: 0.5 })),
    ...programs.map((p) => ({ url: url(`/kegiatan/${p.slug}`), lastModified: new Date(p.updatedAt), priority: 0.6 })),
  ]
}
