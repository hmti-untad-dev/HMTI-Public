'use client'

import { useCallback, useRef, useState } from 'react'

import type { GalleryPhoto } from '@/lib/gallery'
import { Lightbox } from './Lightbox'

type Tile = GalleryPhoto & { thumb?: string | null }

/** Grid foto persegi. Diklik: foto penuh beserta keterangannya (Lightbox). */
export function PhotoGrid({ photos }: { photos: Tile[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const tiles = useRef<(HTMLButtonElement | null)[]>([])
  const tileOf = useCallback((i: number) => tiles.current[i], [])
  const close = useCallback(() => setOpen(null), [])
  return (
    <>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.id}>
            <button
              ref={(el) => {
                tiles.current[i] = el
              }}
              type="button"
              aria-haspopup="dialog"
              aria-label={`Buka foto: ${p.title ?? p.caption?.slice(0, 80) ?? p.alt}`}
              onClick={() => setOpen(i)}
              className="block w-full cursor-zoom-in"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.preview}
                srcSet={p.thumb ? `${p.thumb} 400w, ${p.preview} 800w` : undefined}
                sizes={p.thumb ? '(min-width: 1024px) 18rem, (min-width: 768px) 33vw, 50vw' : undefined}
                alt={p.alt}
                width={400}
                height={400}
                loading={i < 4 ? 'eager' : 'lazy'}
                fetchPriority={i < 4 ? 'high' : undefined}
                decoding="async"
                className="skeleton aspect-square w-full object-cover"
              />
            </button>
            {p.title && <p className="mt-2 text-sm font-semibold leading-snug">{p.title}</p>}
            {p.caption && <p className={`${p.title ? 'mt-0.5' : 'mt-1.5'} line-clamp-2 text-xs text-ink-muted`}>{p.caption}</p>}
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={close} tileOf={tileOf} />}
    </>
  )
}
