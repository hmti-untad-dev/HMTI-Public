import type { Media } from '@/payload-types'

/** Satu foto untuk grid dan lightbox. `preview` (800 px) tampil lebih dulu di lightbox, `full` baru dimuat saat dibuka. */
export type GalleryPhoto = { id: string | number; preview: string; full: string; width: number; height: number; alt: string; title?: string; caption?: string }

export function toGalleryPhoto(id: string | number, media: Media | null, text: { alt: string; title?: string; caption?: string | null }): GalleryPhoto | null {
  if (!media?.url) return null
  return {
    id,
    preview: media.sizes?.card?.url ?? media.url,
    full: media.url,
    width: media.width ?? 1200,
    height: media.height ?? 900,
    alt: media.alt || text.alt,
    title: text.title,
    caption: text.caption ?? undefined,
  }
}
