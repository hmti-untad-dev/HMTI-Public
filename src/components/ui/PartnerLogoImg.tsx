import { mediaOf } from '@/lib/data'
import type { Partner } from '@/payload-types'

/** data-dark untuk <li> logo mitra: "ganti" bila mitra punya logo khusus tema gelap, selain itu pilihan di admin. */
export const partnerDarkMode = (p: Partner) => (mediaOf(p.logoDark)?.url ? 'ganti' : (p.logoOnDark ?? 'asli'))

/**
 * Gambar logo mitra. Bila ada logo versi tema gelap, keduanya dirender dan CSS (globals.css, data-dark="ganti")
 * menampilkan satu sesuai tema, jadi tidak ada kedip saat tema berganti.
 */
export function PartnerLogoImg({ partner, alt, eager }: { partner: Partner; alt: string; eager?: boolean }) {
  const logo = mediaOf(partner.logo)!
  const dark = mediaOf(partner.logoDark)
  const load = eager ? ({ loading: 'eager', fetchPriority: 'low' } as const) : ({ loading: 'lazy' } as const)
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo.url!} alt={alt} width={logo.width ?? undefined} height={logo.height ?? undefined} className={dark?.url ? 'logo-light' : undefined} {...load} decoding="async" draggable={false} />
      {dark?.url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={dark.url} alt={alt} width={dark.width ?? undefined} height={dark.height ?? undefined} className="logo-dark" {...load} decoding="async" draggable={false} />
      )}
    </>
  )
}
