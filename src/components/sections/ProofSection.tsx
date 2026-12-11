import { getAchievements, getTestimonials } from '@/lib/data'
import { Section } from '../ui/Section'
import { Achievements } from './Achievements'
import { Testimonials } from './Testimonials'

/**
 * Prestasi + Testimoni berdampingan. Kolom yang belum punya data asli tidak ditampilkan (isian contoh disaring di
 * lib/data.ts); bila keduanya kosong, section tidak dirender sama sekali.
 */
/** `compact` (beranda): satu testimoni saja, versi lengkap di /kegiatan. */
export async function ProofSection({ tone = 'alt', compact = false }: { tone?: 'default' | 'alt'; compact?: boolean }) {
  const [achievements, testimonials] = await Promise.all([getAchievements({ featured: true }), getTestimonials()])
  const hasA = achievements.length > 0
  const hasT = testimonials.length > 0
  if (!hasA && !hasT) return null
  return (
    <Section tone={tone} action={compact ? { href: '/kegiatan', label: 'Prestasi dan testimoni' } : undefined}>
      <div className={`grid gap-10 ${hasA && hasT ? 'lg:grid-cols-2' : ''}`}>
        {hasA && <Achievements />}
        {hasT && <Testimonials limit={compact ? 1 : 3} />}
      </div>
    </Section>
  )
}
