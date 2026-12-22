import { ActivitySection } from '@/components/sections/ActivitySections'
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
 * tautan "Lihat semua"; versi lengkapnya ada di halaman tujuan (Jejak di /tentang, Prestasi di /kegiatan, FAQ di
 * /layanan). Latar selang-seling hanya pada tiga bab (Kegiatan, Jejak, Layanan & bantuan) agar ritmenya tidak monoton.
 */
export default async function HomePage({ searchParams }: { searchParams: Promise<{ tahun?: string; periode?: string }> }) {
  const [period, { tahun, periode }, jsonLd] = await Promise.all([getActivePeriod(), searchParams, buildHomeJsonLd()])
  return (
    <>
      {/* Data terstruktur untuk mesin pencari dan agen AI; "<" di-escape agar isi admin tidak bisa menutup tag script. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Hero />
      <AboutPreview />
      <TeamPreview periode={periode} />
      {/* Bab "Kegiatan": program unggulan lalu denyut kegiatan, satu latar. */}
      <ProgramsPreview />
      <WorksPreview />
      <ActivitySection period={period} year={Number(tahun) || undefined} hrefFor={(y) => `/?tahun=${y}${periode ? `&periode=${periode}` : ''}#denyut`} tone="alt" />
      <ProofSection tone="default" compact />
      <NewsPreview />
      <LegacySection tone="alt" />
      <GalleryPreview />
      <PartnersSection />
      {/* Bab penutup "Layanan & bantuan": layanan lalu 3 pertanyaan teratas, mengarah ke tombol Ajukan layanan. */}
      <ServicesPreview />
      <FaqSection limit={3} />
    </>
  )
}
