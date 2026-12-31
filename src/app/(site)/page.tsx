import { ActivityPreview } from '@/components/sections/ActivitySections'
import { AboutPreview } from '@/components/sections/AboutPreview'
import { FaqSection } from '@/components/sections/FaqSection'
import { GalleryPreview } from '@/components/sections/GalleryPreview'
import { Hero } from '@/components/sections/Hero'
import { LegacySection } from '@/components/legacy/LegacySection'
import { NewsPreview } from '@/components/sections/NewsPreview'
import { PartnersSection } from '@/components/sections/PartnersSection'
import { ProgramsPreview } from '@/components/sections/ProgramsPreview'
import { ProofSection } from '@/components/sections/ProofSection'
import { ServicesPreview } from '@/components/sections/ServicesPreview'
import { TeamPreview } from '@/components/sections/TeamPreview'
import { WorksPreview } from '@/components/sections/WorksPreview'
import type { Metadata } from 'next'

import { buildHomeJsonLd } from '@/lib/agent-content'
import { getActivePeriod } from '@/lib/data'

// Canonical hanya di beranda; metadataBase di layout menjadikannya URL absolut.
export const metadata: Metadata = { alternates: { canonical: '/' } }

/**
 * Beranda bercerita: siapa kami → apa yang kami kerjakan → bagaimana terlibat. Tiap bagian versi ringkas dengan
 * tautan "Lihat semua"; versi lengkapnya ada di halaman tujuan (Denyut dan Prestasi di /kegiatan, FAQ di /layanan).
 * Latar berbeda hanya pada Jejak, Layanan, Kegiatan, dan FAQ agar ritmenya tidak monoton.
 */
export default async function HomePage({ searchParams }: { searchParams: Promise<{ periode?: string }> }) {
  const [period, { periode }, jsonLd] = await Promise.all([getActivePeriod(), searchParams, buildHomeJsonLd()])
  return (
    <>
      {/* Data terstruktur untuk mesin pencari dan agen AI; "<" di-escape agar isi admin tidak bisa menutup tag script. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Hero />
      <AboutPreview />
      <TeamPreview periode={periode} />
      {/* Pengurus sekarang, lalu para pendahulunya. */}
      <LegacySection tone="alt" dither />
      <ProgramsPreview />
      {/* Karya lalu Layanan: bukti dulu, baru ajakan memesan. */}
      <WorksPreview />
      <ServicesPreview />
      <ActivityPreview period={period} />
      <ProofSection tone="default" compact />
      <NewsPreview />
      <GalleryPreview />
      <PartnersSection />
      <FaqSection limit={3} />
    </>
  )
}
