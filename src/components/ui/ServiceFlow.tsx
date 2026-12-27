import type { CSSProperties } from 'react'

import type { Flow } from '@/content/layanan'
import { PixelIcon } from './PixelIcon'

const LANES = { kamu: { label: 'Kamu', y: 56 }, hmti: { label: 'Pengurus', y: 328 } } as const

/**
 * Diagram alur dua lajur: langkah pemohon di atas, langkah pengurus di bawah (CSS .flow di globals.css).
 * Di bawah 1024px menjadi garis waktu tegak. Satu <ol> untuk kedua tata letak; garis hanya hiasan.
 */
export function ServiceFlow({ flow }: { flow: Flow }) {
  const { steps, loop } = flow
  const n = steps.length
  const x = (i: number) => i * 100 + 50
  const y = (i: number) => LANES[steps[i].who].y
  const path = steps.slice(1).map((_, i) => `M${x(i)} ${y(i)}H${x(i) + 50}V${y(i + 1)}H${x(i + 1)}`).join('')
  return (
    <div className="flow" style={{ '--n': n } as CSSProperties}>
      <div className="flow-lane" aria-hidden="true">
        <span>Kamu</span>
      </div>
      <div className="flow-lane flow-lane--hmti" aria-hidden="true">
        <span>Pengurus</span>
      </div>
      <svg className="flow-lines" viewBox={`0 0 ${n * 100} 544`} preserveAspectRatio="none" aria-hidden="true">
        <path d={path} />
        {loop && <path className="flow-back" d={`M${x(loop.from)} ${y(loop.from)}V12H${x(loop.from - 1)}V${y(loop.from - 1)}`} />}
      </svg>
      <ol className="flow-steps">
        {steps.map((s, i) => (
          <li key={s.title} className="flow-step" data-who={s.who} data-loop={loop?.from === i + 1 || undefined} style={{ '--c': i + 1, '--r': s.who === 'kamu' ? 1 : 2 } as CSSProperties}>
            <span className="flow-node">
              <PixelIcon name={s.icon} className="size-7" />
            </span>
            <div className="flow-text">
              <p className="text-xs font-semibold text-link lg:sr-only">{LANES[s.who].label}</p>
              <h3 className="font-display font-semibold leading-snug">
                {i + 1}. {s.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{s.text}</p>
              {loop?.from === i && <p className="mt-1 text-sm font-medium text-link lg:sr-only">{loop.label}? Kembali ke langkah {i}.</p>}
            </div>
          </li>
        ))}
        {loop && (
          <li className="flow-back-label" aria-hidden="true" style={{ '--c': loop.from } as CSSProperties}>
            {loop.label}
          </li>
        )}
      </ol>
    </div>
  )
}
