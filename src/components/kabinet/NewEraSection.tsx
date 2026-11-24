'use client'

import { NEW_ERA } from '@/content/kabinet'
import { pad } from '@/lib/format'
import { type CabinetTone, CabinetAccordion } from './CabinetAccordion'
import { PixelSpace } from './PixelSpace'

const TONE: CabinetTone = {
  section: 'ne-section bg-era text-era-ink',
  muted: 'text-era-muted',
  summary: 'text-era-ink/75',
  line: 'border-era-line',
  accent: 'text-era-ink',
  hoverLine: 'group-hover:border-era-ink',
  chip: 'bg-era',
}

/**
 * Pengenalan Kabinet New Era (2025), memakai kerangka yang sama dengan All Blue. Kepala accordion berisi langit
 * angkasa pixel art (PixelSpace): nebula, bintang, planet, dan bintang jatuh. Filosofinya rumusan ringan dari bentuk lambang; catatan di panel
 * menyebutkan bahwa kabinet ini tidak menulis filosofi resmi.
 */
export function NewEraSection() {
  return (
    <CabinetAccordion
      id="new-era"
      year={NEW_ERA.year}
      name={NEW_ERA.name}
      summary={NEW_ERA.philosophy[0]}
      logoSrc="/brand/new-era-logo.webp"
      logoClassName="ne-logo"
      tone={TONE}
      headPad="pb-12 sm:pb-14"
      visual={(on) => <PixelSpace active={on} className="ne-sky absolute inset-0 size-full" />}
    >
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="max-w-[60ch]">
          <div className="space-y-4 text-base leading-relaxed text-era-ink/85 sm:text-lg">
            {NEW_ERA.philosophy.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
          <p className="mt-6 border border-era-line px-4 py-3 text-sm text-era-muted">{NEW_ERA.note}</p>
        </div>
        <figure className="mx-auto w-full max-w-[34rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/new-era-logo.webp"
            alt={`Lambang Kabinet ${NEW_ERA.name}`}
            width={1024}
            height={1024}
            loading="lazy"
            decoding="async"
            className="ne-logo aspect-square w-full"
          />
        </figure>
      </div>

      <p className="mt-12 border-t border-era-line pt-6 font-mono text-xs uppercase tracking-[0.25em] text-era-muted">Makna lambang</p>
      <ol className="mt-5 grid gap-px bg-era-line md:grid-cols-3">
        {NEW_ERA.elements.map((e, i) => (
          <li key={e.key} className="ne-card group flex flex-col bg-era p-5 transition-colors hover:bg-era-raised sm:p-6">
            <span aria-hidden="true" className="block h-1 w-12 transition-[width] duration-300 group-hover:w-24" style={{ background: e.color }} />
            <span className="mt-5 flex items-baseline justify-between gap-3">
              <span className="font-mono text-sm" style={{ color: e.color }}>
                {pad(i + 1)}
              </span>
              <span className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-era-muted">{e.alias}</span>
            </span>
            <span className="mt-3 font-display text-2xl font-semibold">{e.name}</span>
            <span className="mt-1 font-medium" style={{ color: e.color }}>
              {e.values}
            </span>
            <span className="mt-3 text-sm leading-relaxed text-era-ink/80">{e.text}</span>
          </li>
        ))}
      </ol>
    </CabinetAccordion>
  )
}
