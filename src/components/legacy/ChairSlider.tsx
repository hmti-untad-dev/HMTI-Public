'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { Focus } from '@/lib/focus'
import { periodYears } from '@/lib/period-years'
import type { PhotoSource } from '@/lib/photo-sources'
import { PixelPortrait } from '../ui/PixelPortrait'
import { PixelTile } from '../ui/PixelTile'
import { ChairMessage } from './ChairMessage'

export type ChairCard = { id: number; name: string; year: number; cabinetName: string | null; photoUrl: string | null; sources?: PhotoSource[]; size?: { w: number; h: number } | null; focus?: Focus | null; poster: boolean; current: boolean; empty: boolean; message?: string | null }

/**
 * Slider para Ketua Umum dari periode ke periode. Gulir-geser native (scroll-snap) supaya mulus di HP dan ringan,
 * ditambah tombol panah dan tombol keyboard kiri/kanan. Potret memakai efek piksel yang sama dengan halaman Kepengurusan.
 * Kartu yang punya pesan bisa diketuk di mana saja; tombol "Baca pesan" adalah jalurnya untuk keyboard dan pembaca layar.
 */
export function ChairSlider({ chairs }: { chairs: ChairCard[] }) {
  const track = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState<ChairCard | null>(null)
  const close = useCallback(() => setOpen(null), [])

  // Mulai dari periode terbaru (ujung kanan): yang paling relevan untuk pengunjung.
  useEffect(() => {
    const t = track.current
    if (t) t.scrollLeft = t.scrollWidth
  }, [])
  const by = (dir: -1 | 1) => {
    const t = track.current
    if (!t) return
    const card = t.querySelector<HTMLElement>('li')
    t.scrollBy({ left: dir * ((card?.offsetWidth ?? 220) + 16), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <div>
      <ul
        ref={track}
        tabIndex={0}
        aria-label="Ketua Umum HMTI UNTAD dari periode ke periode"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') (e.preventDefault(), by(1))
          if (e.key === 'ArrowLeft') (e.preventDefault(), by(-1))
        }}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:thin]"
        data-lenis-prevent-horizontal
      >
        {chairs.map((c) => (
          <li key={c.id} onClick={c.message ? () => setOpen(c) : undefined} className={`w-36 shrink-0 snap-start sm:w-40 ${c.message ? 'cursor-pointer' : ''}`}>
            <figure>
              {c.empty ? (
                <PixelTile title={`Ketua Umum ${c.year}`} className="aspect-[4/5]" />
              ) : (
                <div className="relative aspect-[4/5] overflow-hidden border border-line bg-scrim">
                  <PixelPortrait src={c.photoUrl} sources={c.sources} size={c.size} name={c.name} focus={c.focus} still />
                  {c.current && (
                    <span className="absolute bottom-2 right-2 bg-link px-2 py-0.5 text-xs font-semibold text-surface">Saat ini</span>
                  )}
                </div>
              )}
              <figcaption className="mt-2.5">
                <p className="font-mono text-xl font-bold tabular-nums tracking-tight text-link">{periodYears(c.year)}</p>
                <p className={`text-sm font-semibold leading-tight ${c.empty ? 'text-ink-muted' : ''}`}>{c.name}</p>
                {!c.empty && <p className="text-xs text-ink-muted">Ketua Umum{c.cabinetName ? ` · ${c.cabinetName}` : ''}</p>}
                {c.message && (
                  <button type="button" aria-haspopup="dialog" aria-label={`Baca pesan ${c.name}`} className="flex min-h-11 items-center text-sm font-semibold text-link underline underline-offset-4">
                    Baca pesan
                  </button>
                )}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {chairs.length > 1 && (
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => by(-1)} aria-label="Ketua Umum sebelumnya" className="flex size-10 items-center justify-center border border-line hover:border-brand">
            ←
          </button>
          <button type="button" onClick={() => by(1)} aria-label="Ketua Umum berikutnya" className="flex size-10 items-center justify-center border border-line hover:border-brand">
            →
          </button>
        </div>
      )}
      {open && <ChairMessage chair={open} onClose={close} />}
    </div>
  )
}
