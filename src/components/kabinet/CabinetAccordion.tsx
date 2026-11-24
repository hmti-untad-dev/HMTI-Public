'use client'

import { type ReactNode, useId, useState } from 'react'

/** Kelas warna per kabinet (token Tailwind), supaya kerangka accordion sama tetapi suasananya beda. */
export type CabinetTone = {
  section: string
  muted: string
  summary: string
  line: string
  accent: string
  hoverLine: string
  /** Opsional: latar padat di belakang tombol buka/tutup bila visual di belakangnya ramai. */
  chip?: string
}

type Props = {
  id: string
  year: number
  name: string
  summary: string
  logoSrc: string
  logoClassName?: string
  tone: CabinetTone
  /** Latar animasi kepala accordion; `active` = sedang ditunjuk, difokus, atau terbuka. */
  visual: (active: boolean) => ReactNode
  /** Ruang bawah tombol agar teks tidak tertimpa visual, mis. "pb-24 sm:pb-28". */
  headPad?: string
  children: ReactNode
}

/**
 * Kerangka pengenalan kabinet di /kepengurusan: satu baris kepala (lambang, nama, ringkasan) yang membuka panel
 * filosofi. Tertutup saat halaman dibuka supaya daftar pengurus cepat terlihat. Visual di kepala menyala saat
 * ditunjuk tetikus, difokus keyboard, atau saat panel terbuka.
 */
export function CabinetAccordion({ id, year, name, summary, logoSrc, logoClassName = '', tone, visual, headPad = 'pb-24 sm:pb-28', children }: Props) {
  const [open, setOpen] = useState(false)
  const [hot, setHot] = useState(false)
  const panelId = useId()
  const titleId = `${id}-title`

  return (
    <section id={id} aria-labelledby={titleId} className={tone.section}>
      <div className="relative" onPointerEnter={(e) => e.pointerType === 'mouse' && setHot(true)} onPointerLeave={() => setHot(false)}>
        {visual(hot || open)}
        <div className="mx-auto w-full max-w-site px-4 sm:px-6">
          <h2 id={titleId} className="m-0">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((v) => !v)}
              onFocus={() => setHot(true)}
              onBlur={() => setHot(false)}
              className={`group relative flex w-full items-center gap-5 pt-7 text-left sm:gap-8 sm:pt-9 ${headPad}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoSrc} alt="" width={80} height={80} decoding="async" className={`relative size-14 shrink-0 object-contain sm:size-20 ${logoClassName}`} />
              <span className="relative min-w-0 flex-1">
                <span className={`block font-mono text-xs uppercase tracking-[0.25em] ${tone.muted}`}>Kabinet {year} · Filosofi dan lambang</span>
                <span className="mt-1 block font-display text-3xl font-semibold tracking-tight sm:text-5xl">{name}</span>
                <span className={`mt-1.5 hidden max-w-[62ch] text-sm ${tone.summary} ${open ? '' : 'sm:line-clamp-2'}`}>{summary}</span>
              </span>
              <span className={`relative flex shrink-0 items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] ${tone.accent}`}>
                <span className={`hidden sm:inline ${tone.chip ? `${tone.chip} px-2 py-1` : ''}`}>{open ? 'Tutup' : 'Selengkapnya'}</span>
                <span aria-hidden="true" className={`flex size-10 items-center justify-center border text-lg transition-colors ${tone.line} ${tone.hoverLine} ${tone.chip ?? ''}`}>
                  <span className={`inline-block transition-transform duration-300 ${open ? 'rotate-45' : ''}`}>+</span>
                </span>
              </span>
            </button>
          </h2>
        </div>
      </div>

      <div className="mx-auto w-full max-w-site px-4 sm:px-6">
        <div
          id={panelId}
          className={`grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
          inert={!open}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="pb-14 pt-10 sm:pb-20">{children}</div>
          </div>
        </div>
      </div>
    </section>
  )
}
