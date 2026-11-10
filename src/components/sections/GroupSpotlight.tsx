'use client'

import type { GroupSpot } from '@/lib/group-photo'

type Person = { id: number; name: string; role: string }

type Props<T extends Person> = {
  spots: GroupSpot<T>[]
  currentId: number
  onPick: (id: number) => void
}

/**
 * Lapisan sorotan di atas foto bersama: wilayah orang lain diredupkan, tiap orang diberi penanda dan label nama
 * dengan garis penunjuk. Klik wilayah atau label orang lain untuk berpindah ke orang itu.
 * Posisi berasal dari "Fokus foto" yang diklik di admin; lihat src/lib/group-photo.ts.
 */
export function GroupSpotlight<T extends Person>({ spots, currentId, onPick }: Props<T>) {
  return (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
        {spots.map((s) => {
          const on = s.item.id === currentId
          return (
            <polygon
              key={s.item.id}
              points={s.cell}
              onClick={() => onPick(s.item.id)}
              className={`fill-[#05060c] transition-opacity duration-300 ${on ? 'pointer-events-none opacity-0' : 'cursor-pointer opacity-60 hover:opacity-40'}`}
            />
          )
        })}
      </svg>

      {spots.map((s, i) => {
        const on = s.item.id === currentId
        // Label di atas kepala bila ada ruang (bagian atas bingkai dipakai nomor urut), selain itu di bawah dagu.
        const above = s.y - s.face * 0.8 > 26
        const lead = 7
        const markY = above ? s.y - s.face * 0.8 : s.y + s.face * 0.75
        const align = s.x < 32 ? 'left' : s.x > 68 ? 'right' : 'center'
        const shift = align === 'left' ? '-0.75rem' : align === 'right' ? 'calc(-100% + 0.75rem)' : '-50%'
        return (
          <div
            key={s.item.id}
            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-70'}`}
          >
            {/* Penanda dan garis penunjuk */}
            <span
              className="absolute w-px bg-white/70"
              style={{ left: `${s.x}%`, top: `${above ? markY - lead : markY}%`, height: `${lead}%` }}
              aria-hidden="true"
            />
            <span
              className={`absolute size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-white ${on ? 'bg-link' : 'bg-white/30'}`}
              style={{ left: `${s.x}%`, top: `${markY}%` }}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => onPick(s.item.id)}
              aria-pressed={on}
              aria-label={`Sorot ${s.item.name}, ${s.item.role}`}
              className={`pointer-events-auto absolute max-w-[46%] px-1 py-0.5 text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.85)] ${align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'}`}
              style={{
                left: `${s.x}%`,
                top: `${above ? markY - lead : markY + lead}%`,
                transform: `translate(${shift}, ${above ? '-100%' : '0'})`,
              }}
            >
              <span className="block font-mono text-[0.6rem] tracking-widest text-white/70">{String(i + 1).padStart(2, '0')}</span>
              <span className={`block text-xs leading-tight sm:text-sm ${on ? 'font-semibold' : ''}`}>{s.item.name}</span>
              <span className="mt-0.5 block text-[0.65rem] italic leading-tight text-white/80 sm:text-xs">{s.item.role}</span>
            </button>
          </div>
        )
      })}
    </>
  )
}
