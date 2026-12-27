'use client'

import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import type { GalleryPhoto } from '@/lib/gallery'

const OPEN_MS = 340
const CLOSE_MS = 190
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'

type Props = {
  photos: GalleryPhoto[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
  /** Elemen ubin foto ke-i: titik awal/akhir animasi, dan tempat fokus kembali setelah ditutup. */
  tileOf: (i: number) => HTMLElement | null
}

/**
 * Pratinjau foto penuh: jendela dengan bilah di atas (tutup, nomor), foto utuh, lalu keterangannya di bawah.
 * <dialog> bawaan browser menangani lapisan teratas, kurungan fokus, dan Esc. Panah kiri/kanan, tombol, atau geser
 * untuk berpindah foto; klik di luar jendela untuk menutup.
 */
export function Lightbox({ photos, index, onIndex, onClose, tileOf }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const closing = useRef(false)
  const [ready, setReady] = useState<string | null>(null)
  const photo = photos[index]
  const many = photos.length > 1

  const go = useCallback((dir: number) => many && !closing.current && onIndex((index + dir + photos.length) % photos.length), [index, many, onIndex, photos.length])

  /** Posisi ubin relatif terhadap bingkai foto; null bila ubin di luar layar atau gerak dikurangi. */
  const fromTile = useCallback(() => {
    const el = frame.current
    const r = tileOf(index)?.getBoundingClientRect()
    if (!el || !r || !r.width || r.bottom < 0 || r.top > window.innerHeight || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
    const f = el.getBoundingClientRect()
    return `translate(${r.left + r.width / 2 - f.left - f.width / 2}px, ${r.top + r.height / 2 - f.top - f.height / 2}px) scale(${Math.min(r.width / f.width, r.height / f.height)})`
  }, [index, tileOf])

  // Sekali saat dipasang: buka dialog, lalu foto membesar dari ubinnya.
  useLayoutEffect(() => {
    const d = dialog.current
    if (!d || d.open) return
    d.showModal()
    const from = fromTile()
    if (from) frame.current?.animate([{ transform: from }, { transform: 'none' }], { duration: OPEN_MS, easing: EASE })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    const d = dialog.current
    const to = fromTile()
    if (d) d.dataset.closing = ''
    const done = () => {
      d?.close()
      onClose()
      tileOf(index)?.focus({ preventScroll: true })
    }
    if (to) frame.current?.animate([{ transform: 'none', opacity: 1 }, { transform: to, opacity: 0.2 }], { duration: CLOSE_MS, easing: 'ease-in', fill: 'forwards' })
    window.setTimeout(done, to ? CLOSE_MS : 120)
  }, [fromTile, index, onClose, tileOf])

  // Foto di kiri dan kanan disiapkan supaya perpindahan terasa langsung.
  useEffect(() => {
    if (!many) return
    for (const d of [1, -1]) new Image().src = photos[(index + d + photos.length) % photos.length].full
  }, [index, many, photos])

  if (!photo) return null
  const arrow = 'flex size-11 shrink-0 items-center justify-center text-lg text-ink transition-colors hover:bg-brand-soft/60'
  return (
    <dialog
      ref={dialog}
      className="lb"
      aria-label={photo.title ?? photo.alt}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') (e.preventDefault(), go(1))
        if (e.key === 'ArrowLeft') (e.preventDefault(), go(-1))
      }}
    >
      <div className="lb-window" style={{ '--w': photo.width, '--ratio': photo.width / photo.height } as CSSProperties}>
        <div className="lb-bar">
          <button type="button" onClick={close} aria-label="Tutup" className={arrow} autoFocus>
            <span aria-hidden="true">✕</span>
          </button>
          <p className="min-w-0 flex-1 truncate text-center text-sm font-semibold">{photo.title}</p>
          {many ? (
            <div className="flex items-center">
              <button type="button" onClick={() => go(-1)} aria-label="Foto sebelumnya" className={arrow}>
                <span aria-hidden="true">←</span>
              </button>
              <span className="min-w-12 text-center font-mono text-xs tabular-nums text-ink-muted" aria-live="polite">
                {index + 1} / {photos.length}
              </span>
              <button type="button" onClick={() => go(1)} aria-label="Foto berikutnya" className={arrow}>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          ) : (
            <span className="size-11 shrink-0" />
          )}
        </div>
        <div
          ref={frame}
          className="lb-frame"
          style={{ backgroundImage: `url("${photo.preview}")` }}
          onPointerDown={(e) => {
            swipe.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY }
          }}
          onPointerUp={(e) => {
            const s = swipe.current
            swipe.current = null
            const dx = s ? e.clientX - s.x : 0
            if (s && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5) go(dx < 0 ? 1 : -1)
          }}
        >
          {/* Versi 800 px tampil sebagai latar selagi foto penuh dimuat. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={photo.full} src={photo.full} alt={photo.alt} width={photo.width} height={photo.height} draggable={false} data-ready={ready === photo.full || undefined} onLoad={() => setReady(photo.full)} />
        </div>
        {photo.caption && (
          <p className="lb-caption" tabIndex={photo.caption.length > 220 ? 0 : undefined}>
            {photo.caption}
          </p>
        )}
      </div>
    </dialog>
  )
}
