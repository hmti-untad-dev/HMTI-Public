import type { Metadata } from 'next'

import { AllBlueSection } from '@/components/kabinet/AllBlueSection'
import { NewEraSection } from '@/components/kabinet/NewEraSection'
import { CabinetShowcase, type ShowcaseGroup } from '@/components/sections/CabinetShowcase'
import { ALL_BLUE, NEW_ERA } from '@/content/kabinet'
import { FOTO_PERIODE } from '@/content/foto-periode'
import { Container } from '@/components/ui/Container'
import { Empty } from '@/components/ui/Empty'
import type { Fact } from '@/components/ui/FactStrip'
import { PageHeader } from '@/components/ui/PageHeader'
import { PhotoMarquee } from '@/components/ui/PhotoMarquee'
import { YearSelector } from '@/components/ui/YearSelector'
import { type CabinetMember, getCabinet, getSiteSettings, resolvePeriod } from '@/lib/data'
import { roleLabel } from '@/lib/format'
import { photoKey } from '@/lib/group-photo'
import { periodYears } from '@/lib/period-years'
import { photoSize, photoSources } from '@/lib/photo-sources'

export const metadata: Metadata = {
  title: 'Kepengurusan',
  description: 'Susunan pengurus HMTI UNTAD per departemen pada periode aktif dan periode sebelumnya.',
  alternates: { canonical: '/kepengurusan' },
}

function toShowcase(m: CabinetMember) {
  return {
    id: m.id,
    name: m.person.name,
    role: roleLabel(m.position, m.department?.name, m.picOf),
    photoUrl: m.photo?.url ?? null,
    photoKey: photoKey(m.photo),
    photoSize: photoSize(m.photo),
    photoSources: photoSources(m.photo),
    focus: m.focus,
    instagram: m.person.instagram ?? null,
    poster: m.poster,
  }
}

export default async function CabinetPage({ searchParams }: { searchParams: Promise<{ periode?: string }> }) {
  const { periode } = await searchParams
  const [{ period, periods }, settings] = await Promise.all([resolvePeriod(periode), getSiteSettings()])
  const cabinet = await getCabinet(period)

  const groups: ShowcaseGroup[] = [
    { key: 'bph', label: 'BPH', title: 'Badan Pengurus Harian', members: cabinet.bph.map(toShowcase) },
    { key: 'koordinator', label: 'Koordinator', title: 'Koordinator Departemen', members: cabinet.coordinators.map(toShowcase) },
    ...cabinet.departments.map((d) => ({
      key: d.slug,
      label: d.name,
      title: d.name,
      // Koordinator sudah ada di tab "Koordinator"; tab departemen berisi anggotanya saja.
      members: (cabinet.byDepartment.get(d.id) ?? []).filter((m) => m.position !== 'koordinator').map(toShowcase),
    })),
    { key: 'pengawas', label: 'BPO', title: 'Badan Pengawas Organisasi', members: cabinet.pengawas.map(toShowcase) },
    { key: 'pembina', label: 'Pembina', title: 'Pembina', members: cabinet.pembina.map(toShowcase) },
  ].filter((g) => g.members.length > 0)

  const active = period?.status === 'active'
  const departemen = cabinet.departments.filter((d) => (cabinet.byDepartment.get(d.id) ?? []).length > 0).length
  const facts: Fact[] | undefined = period
    ? [
        { label: 'Kabinet', value: period.cabinetName || periodYears(period.year), note: `Periode ${periodYears(period.year)}` },
        { label: 'Pengurus', value: `${cabinet.total} orang`, note: 'Termasuk BPO dan pembina' },
        { label: 'Departemen', value: String(departemen), note: 'Di bawah Dewan Eksekutif' },
        { label: 'Status', value: active ? 'Menjabat' : 'Arsip', note: active ? 'Kepengurusan saat ini' : 'Kepengurusan sebelumnya' },
      ]
    : undefined

  return (
    <>
      <PageHeader dither="punggung" title={`Pengurus ${settings.orgName || 'HMTI UNTAD'}`} facts={facts}>
        <p>Orang-orang yang menjalankan himpunan pada tiap periode. Pilih kelompok atau departemen untuk melihat anggotanya.</p>
        <YearSelector
          className="mt-5"
          years={periods.map((p) => p.year)}
          current={period?.year}
          hrefFor={(y) => `/kepengurusan?periode=${y}`}
        />
      </PageHeader>

      {/* Filosofi dan lambang kabinet per periode: All Blue (2026) dan New Era (2025). */}
      {period?.year === ALL_BLUE.year && <AllBlueSection />}
      {period?.year === NEW_ERA.year && <NewEraSection />}
      {/* Periode tanpa kabinet: foto kepengurusan berjalan, bila ada. */}
      {period && FOTO_PERIODE[period.year] && (
        <div className="py-8 sm:py-10">
          <PhotoMarquee photos={FOTO_PERIODE[period.year]} label={`Foto kepengurusan ${period.year}`} />
        </div>
      )}

      {period && groups.length > 0 ? (
        // key memaksa state komponen (tab & indeks) direset saat periode berganti.
        <CabinetShowcase key={period.id} orgName={settings.orgName || 'HMTI'} year={period.year} groups={groups} />
      ) : (
        <Container className="pb-16">
          <Empty>Data pengurus periode ini belum diisi.</Empty>
        </Container>
      )}
    </>
  )
}
