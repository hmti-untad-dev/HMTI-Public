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
import { getActivePeriod } from '@/lib/data'

/**
 * Beranda bercerita: siapa kami → apa yang kami kerjakan → bagaimana terlibat. Tiap bagian versi ringkas dengan
 * tautan "Lihat semua"; versi lengkapnya ada di halaman tujuan (Jejak di /tentang, Prestasi di /kegiatan, FAQ di
 * /layanan). Latar selang-seling hanya pada tiga bab (Kegiatan, Jejak, Layanan & bantuan) agar ritmenya tidak monoton.
 */
export default async function HomePage({ searchParams }: { searchParams: Promise<{ tahun?: string; periode?: string }> }) {
  const [period, { tahun, periode }] = await Promise.all([getActivePeriod(), searchParams])
  return (
    <>
      <Hero />
      <AboutPreview />
      <TeamPreview periode={periode} />
      {/* Bab "Kegiatan": program unggulan lalu denyut kegiatan, satu latar. */}
      <ProgramsPreview />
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
