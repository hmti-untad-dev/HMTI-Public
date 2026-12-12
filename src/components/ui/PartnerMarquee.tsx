import { mediaOf } from '@/lib/data'
import type { CSSProperties } from 'react'
import type { Partner } from '@/payload-types'
import { PartnerLogoImg, partnerDarkMode } from './PartnerLogoImg'

/**
 * Logo mitra berjalan tanpa henti (CSS saja, tanpa JS): daftar digandakan lalu lintasan digeser -50%, sehingga
 * sambungannya mulus. Berhenti saat ditunjuk atau difokus keyboard, lanjut saat dilepas. Salinan kedua disembunyikan
 * dari pembaca layar dan tab. Kecepatan menyesuaikan jumlah logo (±3,2 detik per logo).
 * Gambar dimuat langsung (bukan lazy): posisi yang digeser animasi CSS tidak memicu lazy-load, sehingga logo
 * baru muncul saat marquee berhenti di-hover.
 */
export function PartnerMarquee({ partners }: { partners: Partner[] }) {
  const items = partners.filter((p) => mediaOf(p.logo)?.url)
  if (items.length === 0) return null

  const list = (copy: boolean) => (
    <ul className="marquee-list" aria-hidden={copy || undefined}>
      {items.map((p) => {
        const img = <PartnerLogoImg partner={p} alt={copy ? '' : p.name} eager />
        return (
          <li key={p.id} title={p.name} data-dark={partnerDarkMode(p)}>
            {p.url ? (
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="marquee-item" tabIndex={copy ? -1 : undefined}>
                {img}
              </a>
            ) : (
              <span className="marquee-item">{img}</span>
            )}
          </li>
        )
      })}
    </ul>
  )

  return (
    <div className="marquee" data-pause-offscreen style={{ '--marquee-duration': `${Math.max(30, items.length * 3.2)}s` } as CSSProperties}>
      <div className="marquee-track">
        {list(false)}
        {list(true)}
      </div>
    </div>
  )
}
