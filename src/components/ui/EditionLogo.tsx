import { mediaOf } from '@/lib/data'
import type { Edition } from '@/payload-types'

/**
 * Logo resmi edisi kegiatan (mis. logo I-Fest per tahun). Bila ada versi tema gelap, keduanya dirender dan CSS
 * (data-dark="ganti" di globals.css) menampilkan satu sesuai tema.
 */
export function EditionLogo({ edition, className = '' }: { edition: Edition; className?: string }) {
  const logo = mediaOf(edition.logo)
  if (!logo?.url) return null
  const dark = mediaOf(edition.logoDark)
  return (
    <span data-dark={dark?.url ? 'ganti' : 'asli'} className={`edition-logo ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo.url} alt={`Logo ${edition.title}`} width={logo.width ?? undefined} height={logo.height ?? undefined} className={dark?.url ? 'logo-light' : undefined} decoding="async" />
      {dark?.url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={dark.url} alt={`Logo ${edition.title}`} width={dark.width ?? undefined} height={dark.height ?? undefined} className="logo-dark" decoding="async" />
      )}
    </span>
  )
}
