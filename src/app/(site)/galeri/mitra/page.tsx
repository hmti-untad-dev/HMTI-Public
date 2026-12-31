import type { Metadata } from 'next'
import Link from '@/components/ui/AppLink'

import { Container } from '@/components/ui/Container'
import { Empty } from '@/components/ui/Empty'
import { GalleryTabs } from '@/components/ui/GalleryTabs'
import { PageHeader } from '@/components/ui/PageHeader'
import { PartnerGroups } from '@/components/ui/PartnerGroups'
import { getAllPartners } from '@/lib/data'

export const metadata: Metadata = { title: 'Mitra dan sponsor', description: 'Instansi, usaha, dan komunitas yang mendukung kegiatan HMTI UNTAD.', alternates: { canonical: '/galeri/mitra' } }

/**
 * Dokumentasi semua mitra yang pernah bekerja sama, dalam satu daftar per peran (kolaborator → media partner).
 * Sengaja tidak dipecah per kegiatan/edisi; mitra per edisi tetap tampil di halaman edisinya. Nama muncul saat logo ditunjuk.
 */
export default async function PartnersPage() {
  const partners = await getAllPartners()

  return (
    <>
      <PageHeader dither="cahaya" title="Mitra dan sponsor">
        <p>Instansi, usaha, dan komunitas yang mendukung kegiatan HMTI UNTAD. Tertarik bekerja sama? Ajukan lewat layanan kerja sama.</p>
      </PageHeader>
      <Container className="space-y-10 py-12">
        <GalleryTabs current="/galeri/mitra" />
        {partners.length === 0 ? (
          <Empty>Belum ada data mitra.</Empty>
        ) : (
          <section aria-labelledby="semua-mitra">
            <div className="mb-6">
              <h2 id="semua-mitra" className="font-display text-2xl font-bold">
                Semua mitra
              </h2>
              <p className="text-sm text-ink-muted">
                {partners.length} instansi, usaha, dan komunitas yang pernah bekerja sama dengan HMTI UNTAD.
              </p>
            </div>
            <PartnerGroups partners={partners} />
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
