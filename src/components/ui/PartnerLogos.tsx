import { mediaOf } from '@/lib/data'
import type { Partner } from '@/payload-types'
import { PartnerLogoImg, partnerDarkMode } from './PartnerLogoImg'

/**
 * Logo mitra dalam sel persegi bergaris tipis tanpa latar. Logo gelap dibuat putih di tema gelap lewat data-dark
 * (lihat globals.css). Nama mitra muncul di bawah logo saat sel ditunjuk atau difokus (.partner-name). Sel bertaut
 * bila mitra punya situs. Mitra tanpa logo dilewati; pemanggil menampilkannya sebagai teks.
 */
export function PartnerLogos({ partners, size = 'md' }: { partners: Partner[]; size?: 'sm' | 'md' }) {
  const items = partners.filter((p) => mediaOf(p.logo)?.url)
  if (items.length === 0) return null
  const grid = size === 'sm' ? 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6' : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7'
  return (
    <ul className={`grid gap-2 ${grid}`}>
      {items.map((p) => {
        const img = (
          <>
            <PartnerLogoImg partner={p} alt={p.name} />
            <span className="partner-name" aria-hidden="true">
              {p.name}
            </span>
          </>
        )
        return (
          <li key={p.id} data-dark={partnerDarkMode(p)}>
            {p.url ? (
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="partner-logo">
                {img}
              </a>
            ) : (
              <span className="partner-logo">{img}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
