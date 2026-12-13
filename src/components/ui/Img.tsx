import type { Media } from '@/payload-types'
import { PixelTile } from './PixelTile'

type Props = {
  media?: Media | null
  label?: string
  /** Teks besar di ubin pengganti bila judul sudah tampil di bawah kartu (mis. kategori). Default: label. */
  placeholder?: string
  className?: string
}

/**
 * Gambar dari Media, atau ubin piksel (PixelTile) bila belum ada.
 * Pakai <img> biasa agar skeleton tidak butuh konfigurasi domain next/image;
 * ganti ke next/image saat storage media final.
 */
export function Img({ media, label, placeholder, className = '' }: Props) {
  const src = media?.sizes?.card?.url ?? media?.url
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    // Titik fokus dari admin Payload menjaga subjek tetap terlihat saat foto lebar dipotong ke kartu tegak.
    const focus = media?.focalX != null && media?.focalY != null ? { objectPosition: `${media.focalX}% ${media.focalY}%` } : undefined
    return <img src={src} alt={media?.alt ?? label ?? ''} className={`skeleton object-cover ${className}`} style={focus} loading="lazy" />
  }
  return <PixelTile title={placeholder ?? label ?? 'Gambar belum tersedia'} label={label} className={className} />
}
