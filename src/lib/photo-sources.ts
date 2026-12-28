/**
 * Pilihan berkas untuk satu foto orang, dari yang paling ringan. Ukuran `thumbnail` Payload tidak dipakai karena
 * dipotong persegi dari tengah (kepala bisa hilang); ukuran kecil dibuat pengecil gambar Next dari versi 800 px.
 */
export type PhotoSource = { src: string; w: number }

type MediaLike =
  | {
      url?: string | null
      width?: number | null
      height?: number | null
      sizes?: { card?: { url?: string | null; width?: number | null } | null } | null
    }
  | null
  | undefined

/** Lebar yang diizinkan pengecil gambar Next (bawaan imageSizes dan deviceSizes). */
const SMALL = [256, 384, 640]

export function photoSources(m: MediaLike): PhotoSource[] {
  if (!m?.url || !m.width) return []
  const card = m.sizes?.card
  const base: PhotoSource = card?.url && card.width ? { src: card.url, w: card.width } : { src: m.url, w: m.width }
  const small = base.src.startsWith('/')
    ? SMALL.filter((w) => w < base.w).map((w) => ({ src: `/_next/image?url=${encodeURIComponent(base.src)}&w=${w}&q=75`, w }))
    : []
  return [...small, base, ...(m.width > base.w ? [{ src: m.url, w: m.width }] : [])]
}

/** Berkas terkecil yang lebarnya cukup untuk `width` piksel layar. */
export const pickSource = (sources: PhotoSource[], width: number) => sources.find((s) => s.w >= width) ?? sources.at(-1) ?? null

export const photoSize = (m: MediaLike) => (m?.width && m.height ? { w: m.width, h: m.height } : null)
