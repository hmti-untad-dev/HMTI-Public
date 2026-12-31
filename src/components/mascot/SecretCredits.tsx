'use client'

import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

import { KREDIT, KREDIT_PENUTUP } from '@/content/kredit'
import { PaluFooter } from '../layout/PaluFooter'

const CLOSE_MS = 150

/**
 * Kredit: pembuat dan kontributor situs di atas pemandangan Teluk Palu, seperti penutup film. Dibuka dari Teemo atau tombol footer.
 * Cangkangnya `dialog.lb` yang sama dengan galeri: Esc, tombol tutup, atau klik di luar untuk menutup; fokus kembali ke pembukanya.
 */
export function SecretCredits({ onClose, closing = KREDIT_PENUTUP }: { onClose: () => void; closing?: string }) {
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
    timer.current = window.setTimeout(() => {
      d.close()
      onClose()
    }, CLOSE_MS)
  }, [onClose])

  // Di luar .teemo, karena animasi di dalamnya berhenti saat Teemo tidak terlihat (data-pause-offscreen).
  return createPortal(
    <dialog
      ref={dialog}
      className="lb"
      aria-labelledby="kredit-judul"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="sc-window">
        <div className="relative isolate px-6 pb-44 pt-10 text-center sm:px-10">
          <PaluFooter className="h-full" moon={0.86} />
          <h2 id="kredit-judul" className="font-display text-2xl font-bold sm:text-3xl">
            Di balik situs ini
          </h2>
          <dl className="mt-7 space-y-4">
            {KREDIT.map((k) => (
              <div key={k.role}>
                <dt className="text-sm text-ink-muted">{k.role}</dt>
                {k.people && (
                  <dd className="mb-2 mt-1">
                    <ul className="grid gap-x-6 gap-y-1 font-medium sm:grid-cols-2">
                      {k.people.map((name) => (
                        <li key={name}>{name}</li>
                      ))}
                    </ul>
                  </dd>
                )}
                {k.names.map((name) => (
                  <dd key={name} className="font-display text-lg font-semibold leading-snug">
                    {name}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
          <p className="mt-7 text-sm">{closing}</p>
        </div>
        <button type="button" onClick={close} aria-label="Tutup kredit" className="cm-close" autoFocus>
          <span aria-hidden="true">✕</span>
        </button>
      </div>
    </dialog>,
    document.body,
  )
}
