import { getWorks } from '@/lib/data'
import { WorkCard } from '../cards/WorkCard'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

/** Tiga karya pilihan (centang "Tampil di beranda"). Tidak tampil bila belum ada. */
export async function WorksPreview() {
  const works = (await getWorks({ featured: true })).slice(0, 3)
  if (works.length === 0) return null
  return (
    <Section title="Karya" action={{ href: '/riset/karya', label: 'Lihat semua' }}>
      <Reveal as="ul" stagger className="grid gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {works.map((w) => (
          <li key={w.id}>
            <WorkCard item={w} compact />
          </li>
        ))}
      </Reveal>
    </Section>
  )
}
