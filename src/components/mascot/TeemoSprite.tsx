import type { CSSProperties } from 'react'

import { type Anim, SPRITE } from '@/lib/teemo'

/**
 * Satu gerakan Teemo dari sprite (public/teemo/), diputar CSS tanpa JavaScript. `cell` = ukuran satu piksel gambar di
 * layar. `once` memutar sekali lalu diam di frame akhir. Gerak dikurangi: frame pertama saja.
 */
export function TeemoSprite({ anim, cell = 2, once = false, className = '' }: { anim: Anim; cell?: number; once?: boolean; className?: string }) {
  const { baris, frame, fps } = SPRITE.anim[anim]
  const style = {
    '--c': `${cell}px`,
    '--row': baris,
    '--n': frame,
    animationDuration: `${frame / fps}s`,
    animationIterationCount: once ? 1 : 'infinite',
  } as CSSProperties
  return <span key={anim} aria-hidden="true" className={`teemo-sprite teemo-play ${className}`} style={style} />
}
