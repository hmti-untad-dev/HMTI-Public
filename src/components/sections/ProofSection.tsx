import { getAchievements, getTestimonials } from '@/lib/data'
import { Section } from '../ui/Section'
import { Achievements } from './Achievements'
import { Testimonials } from './Testimonials'

/**
 * Prestasi + Testimoni berdampingan. Kolom yang belum punya data asli tidak ditampilkan (isian contoh disaring di
 * lib/data.ts); bila keduanya kosong, section tidak dirender sama sekali.
 */
/** `compact` (beranda): poster di samping teks saat di HP dan satu testimoni saja, versi lengkap di /kegiatan. */
export async function ProofSection({ tone = 'alt', compact = false }: { tone?: 'default' | 'alt'; compact?: boolean }) {
  const [achievements, testimonials] = await Promise.all([getAchievements({ featured: true }), getTestimonials()])
  const hasA = achievements.length > 0
  const hasT = testimonials.length > 0
  if (!hasA && !hasT) return null
  return (
    <Section tone={tone}>
      <div className={`grid gap-10 ${hasA && hasT ? 'lg:grid-cols-2' : ''}`}>
        {hasA && <Achievements compact={compact} />}
        {hasT && <Testimonials limit={compact ? 1 : 3} compact={compact} />}
      </div>
    </Section>
  )
}
