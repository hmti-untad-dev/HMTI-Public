'use client'

import { useCallback, useEffect, useRef } from 'react'

import { periodYears } from '@/lib/period-years'
import { PixelPortrait } from '../ui/PixelPortrait'
import type { ChairCard } from './ChairSlider'

const CLOSE_MS = 150

/**
 * Pesan seorang Ketua Umum, dibuka dari kartunya di Jejak Kepemimpinan. Cangkangnya sama dengan pratinjau foto galeri
 * (`dialog.lb`): Esc, tombol tutup, atau klik di luar jendela untuk menutup; fokus lalu kembali ke tombol kartu.
 */
export function ChairMessage({ chair, onClose }: { chair: ChairCard; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const timer = useRef(0)

  useEffect(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
    return () => window.clearTimeout(timer.current)
  }, [])

  const close = useCallback(() => {
    const d = dialog.current
    if (!d || d.dataset.closing !== undefined) return
    d.dataset.closing = ''
    // close() bawaan mengembalikan fokus ke tombol yang membukanya.
    timer.current = window.setTimeout(() => {
      d.close()
      onClose()
    }, CLOSE_MS)
  }, [onClose])

  return (
    <dialog
      ref={dialog}
      className="lb"
      aria-label={`Pesan dari ${chair.name}`}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="cm-window">
        <div className="cm-photo">
          <PixelPortrait src={chair.photoUrl} sources={chair.sources} size={chair.size} name={chair.name} focus={chair.focus} still />
        </div>
        <div className="cm-who">
          <p className="font-mono text-xl font-bold tabular-nums tracking-tight text-link">{periodYears(chair.year)}</p>
          <h3 className="font-display text-xl font-semibold leading-tight sm:text-2xl">{chair.name}</h3>
          <p className="mt-1 text-sm text-ink-muted">Ketua Umum{chair.cabinetName ? ` · ${chair.cabinetName}` : ''}</p>
        </div>
        <blockquote className="cm-text">
          <p>{chair.message}</p>
        </blockquote>
        <button type="button" onClick={close} aria-label="Tutup pesan" className="cm-close" autoFocus>
          <span aria-hidden="true">✕</span>
        </button>
      </div>
    </dialog>
  )
}
