import type { CSSProperties } from 'react'

/** Angka status dari piksel, bahasa visual yang sama dengan jargon beranda. Sebagian piksel "lepas" dari tempatnya. */
const GLYPHS: Record<string, string[]> = {
  '0': ['01110', '11011', '11011', '11011', '11011', '11011', '01110'],
  '4': ['11011', '11011', '11011', '11111', '00011', '00011', '00011'],
  '5': ['11111', '11000', '11110', '00011', '00011', '11011', '01110'],
}
const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

export function PixelDigits({ code, className = '' }: { code: string; className?: string }) {
  const cells = [...code].flatMap((ch, d) =>
    (GLYPHS[ch] ?? []).flatMap((row, y) =>
      [...row].flatMap((on, x) => {
        if (on !== '1') return []
        const n = d * 100 + y * 10 + x + 1
        const r = hash(n)
        // Hanya angka tengah yang runtuh, supaya kodenya tetap terbaca.
        const loose = d === 1 && r > 0.86
        return [{ key: n, x: d * 6 + x, y, loose, dx: loose ? Math.round((hash(n + 7) - 0.5) * 5) : 0, dy: loose ? 9 - y : 0, delay: Math.round(r * 260) }]
      }),
    ),
  )
  return (
    <svg viewBox={`0 0 ${code.length * 6 - 1} 10`} role="img" aria-label={`Kode ${code}`} shapeRendering="crispEdges" className={className}>
      {cells.map((c) => (
        <rect
          key={c.key}
          x={c.x + 0.05}
          y={c.y + 0.05}
          width="0.9"
          height="0.9"
          fill={c.loose ? 'var(--ink-muted)' : 'var(--link)'}
          className={c.loose ? 'px-loose' : undefined}
          style={c.loose ? ({ '--dx': `${c.dx}px`, '--dy': `${c.dy}px`, '--dl': `${c.delay}ms` } as CSSProperties) : undefined}
        />
      ))}
    </svg>
  )
}
