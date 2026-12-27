import type { Media } from '@/payload-types'
import { PixelTile } from './PixelTile'

type Props = {
  media?: Media | null
  label?: string
  /** Teks besar di ubin pengganti bila judul sudah tampil di bawah kartu (mis. kategori). Default: label. */
  placeholder?: string
  className?: string
  /**
   * thumb: ubin kecil di grid (browser memilih 400 atau 800 px) · card: kartu, 800 px · full: gambar utama halaman,
   * sampai 2000 px di layar lebar.
   */
  variant?: 'thumb' | 'card' | 'full'
  /** Lebar tampil untuk memilih berkas; default sesuai variant. */
  sizes?: string
  /** Gambar yang langsung terlihat saat halaman dibuka: dimuat lebih dulu, tidak ditunda. */
  priority?: boolean
}

const SIZES = { thumb: '(min-width: 1024px) 18rem, (min-width: 768px) 33vw, 50vw', card: undefined, full: '(min-width: 1024px) 60vw, 100vw' }

/** Daftar berkas per lebar. Ukuran 400 px dipotong persegi, jadi hanya dipakai untuk ubin (thumb). */
function srcSet(media: Media, variant: NonNullable<Props['variant']>) {
  const { thumbnail, card } = media.sizes ?? {}
  if (variant === 'card' || !card?.url || !card.width) return undefined
  const extra = variant === 'thumb' ? thumbnail : media
  return extra?.url && extra.width && extra.width !== card.width ? `${extra.url} ${extra.width}w, ${card.url} ${card.width}w` : undefined
}

/** Gambar dari Media, atau ubin piksel (PixelTile) bila belum ada. */
export function Img({ media, label, placeholder, className = '', variant = 'card', sizes, priority }: Props) {
  const src = media?.sizes?.card?.url ?? media?.url
  if (media && src) {
    // Titik fokus dari admin Payload menjaga subjek tetap terlihat saat foto lebar dipotong ke kartu tegak.
    const focus = media.focalX != null && media.focalY != null ? { objectPosition: `${media.focalX}% ${media.focalY}%` } : undefined
    const set = srcSet(media, variant)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        srcSet={set}
        sizes={set ? (sizes ?? SIZES[variant]) : undefined}
        width={media.width ?? undefined}
        height={media.height ?? undefined}
        alt={media.alt || label || ''}
        className={`skeleton object-cover ${className}`}
        style={focus}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
      />
    )
  }
  return <PixelTile title={placeholder ?? label ?? 'Gambar belum tersedia'} label={label} className={className} />
}
