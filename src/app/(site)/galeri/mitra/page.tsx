import type { Metadata } from 'next'
import Link from '@/components/ui/AppLink'

import { Container } from '@/components/ui/Container'
import { EditionLogo } from '@/components/ui/EditionLogo'
import { Empty } from '@/components/ui/Empty'
import { GalleryTabs } from '@/components/ui/GalleryTabs'
import { PageHeader } from '@/components/ui/PageHeader'
import { PartnerGroups } from '@/components/ui/PartnerGroups'
import { editionYear, getAllPartners } from '@/lib/data'
import type { Edition, Partner } from '@/payload-types'

export const metadata: Metadata = { title: 'Mitra dan sponsor', description: 'Instansi, usaha, dan komunitas yang mendukung kegiatan HMTI UNTAD.' }

/** Semua mitra dikelompokkan per edisi kegiatan (terbaru dulu), lalu per peran. Mitra tanpa edisi masuk "Mitra lainnya". */
export default async function PartnersPage() {
  const partners = await getAllPartners()
  const byEdition = new Map<number, { edition: Edition; items: Partner[] }>()
  const others: Partner[] = []
  for (const p of partners) {
    const eds = (p.editions ?? []).filter((e): e is Edition => typeof e === 'object' && e !== null)
    if (eds.length === 0) others.push(p)
    for (const e of eds) {
      const g = byEdition.get(e.id) ?? { edition: e, items: [] }
      g.items.push(p)
      byEdition.set(e.id, g)
    }
  }
  const groups = [...byEdition.values()].sort((a, b) => (b.edition.startDate ?? '').localeCompare(a.edition.startDate ?? ''))

  return (
    <>
      <PageHeader title="Mitra dan sponsor">
        <p>Instansi, usaha, dan komunitas yang mendukung kegiatan HMTI UNTAD. Tertarik bekerja sama? Ajukan lewat layanan kerja sama.</p>
      </PageHeader>
      <Container className="space-y-10 py-12">
        <GalleryTabs current="/galeri/mitra" />
        {partners.length === 0 && <Empty>Belum ada data mitra.</Empty>}
        {groups.map(({ edition, items }) => {
          const program = typeof edition.program === 'object' ? edition.program : null
          return (
            <section key={edition.id} aria-labelledby={`edisi-${edition.id}`} className="border-t border-line pt-10 first-of-type:border-t-0 first-of-type:pt-0">
              <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <EditionLogo edition={edition} className="h-14" />
                <div>
                  <h2 id={`edisi-${edition.id}`} className="font-display text-2xl font-bold">
                    {program ? (
                      <Link href={`/kegiatan/${program.slug}/${editionYear(edition)}`} className="hover:text-link">
                        {edition.title}
                      </Link>
                    ) : (
                      edition.title
                    )}
                  </h2>
                  <p className="text-sm text-ink-muted">{items.length} mitra</p>
                </div>
              </div>
              <PartnerGroups partners={items} />
            </section>
          )
        })}
        {others.length > 0 && (
          <section aria-labelledby="mitra-lainnya" className="border-t border-line pt-10">
            <h2 id="mitra-lainnya" className="mb-6 font-display text-2xl font-bold">
              Mitra lainnya
            </h2>
            <PartnerGroups partners={others} />
          </section>
        )}
        <p className="border-t border-line pt-8 text-sm text-ink-muted">
          Ingin mendukung kegiatan HMTI UNTAD?{' '}
          <Link href="/layanan/kerja-sama" className="font-medium text-link hover:underline">
            Ajukan kerja sama →
          </Link>
        </p>
      </Container>
    </>
  )
}
