import { PartnerMarquee } from '@/components/ui/PartnerMarquee'
import { Section } from '@/components/ui/Section'
import { getPartners } from '@/lib/data'

/** Logo mitra berjalan di beranda. Mitra baru di edisi kegiatan mana pun otomatis muncul di sini. */
export async function PartnersSection() {
  const partners = await getPartners()
  if (partners.length === 0) return null
  return (
    <Section id="mitra" title="Mitra HMTI UNTAD">
      <p className="-mt-3 mb-10 max-w-2xl text-ink-muted">Instansi, usaha, dan komunitas yang mendukung kegiatan himpunan, dari I-Fest sampai program kerja lainnya.</p>
      <PartnerMarquee partners={partners} />
    </Section>
  )
}
