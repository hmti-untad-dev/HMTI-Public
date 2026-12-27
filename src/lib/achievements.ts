import type { Achievement } from '@/payload-types'

const LEVELS: Record<string, string> = { kampus: 'Tingkat kampus', regional: 'Regional', nasional: 'Nasional', internasional: 'Internasional' }

/** "Juara 1 · Nasional": keterangan ringkas prestasi untuk halaman publik. Nama tim sengaja tidak ikut. */
export const achievementMeta = (a: Pick<Achievement, 'rank' | 'level'>) => [a.rank, a.level && LEVELS[a.level]].filter(Boolean).join(' · ')
