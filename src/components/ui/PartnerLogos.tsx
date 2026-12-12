import { mediaOf } from '@/lib/data'
import type { Partner } from '@/payload-types'

/**
 * Logo mitra dalam sel persegi bergaris tipis tanpa latar (halaman edisi). Logo gelap dibuat putih di tema gelap
 * lewat data-dark (lihat globals.css). Sel bertaut bila mitra punya situs. Mitra tanpa logo dilewati; halaman edisi
 * menampilkannya sebagai teks.
 */
export function PartnerLogos({ partners, size = 'md' }: { partners: Partner[]; size?: 'sm' | 'md' }) {
  const items = partners.filter((p) => mediaOf(p.logo)?.url)
  if (items.length === 0) return null
  const grid = size === 'sm' ? 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6' : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7'
  return (
    <ul className={`grid gap-2 ${grid}`}>
      {items.map((p) => {
        const logo = mediaOf(p.logo)!
        const img = (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo.url!} alt={p.name} width={logo.width ?? undefined} height={logo.height ?? undefined} loading="lazy" decoding="async" />
        )
        return (
          <li key={p.id} title={p.name} data-dark={p.logoOnDark ?? 'asli'}>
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
