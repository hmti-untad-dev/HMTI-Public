import type { CSSProperties } from 'react'

import type { FotoPeriode } from '@/content/foto-periode'

/** Foto minimal per paruh lintasan, supaya layar lebar tidak menampilkan celah kosong saat fotonya sedikit. */
const MIN_PER_HALF = 8

/**
 * Foto berjalan tanpa henti, memakai lintasan .marquee yang sama dengan logo mitra (CSS saja). Berhenti saat ditunjuk
 * atau difokus. Hanya putaran pertama yang dibaca pembaca layar; saat gerak dikurangi, salinannya disembunyikan dan
 * foto digulir mendatar.
 */
export function PhotoMarquee({ photos, label }: { photos: FotoPeriode[]; label: string }) {
  if (photos.length === 0) return null
  const rounds = Math.ceil(MIN_PER_HALF / photos.length)

  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="marquee photo-marquee"
      data-pause-offscreen
      style={{ '--marquee-duration': `${rounds * photos.length * 9}s` } as CSSProperties}
    >
      <div className="marquee-track">
        {Array.from({ length: rounds * 2 }, (_, i) => (
          <ul key={i} className="marquee-list" aria-hidden={i > 0 || undefined}>
            {photos.map((p) => (
              <li key={p.src}>
                {/* Tidak lazy: geseran animasi CSS tidak memicu lazy-load (lihat PartnerMarquee). */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt={i > 0 ? '' : p.alt} width={p.w} height={p.h} decoding="async" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
