import { OG_PENGURUS, OG_SIZE, renderOgCard } from '@/lib/og-card'

// Sama dengan opengraph-image; X/Twitter membaca tag twitter:image tersendiri. Versi: 1.
export const alt = 'Dari Masa ke Masa: form untuk pengurus HMTI UNTAD terdahulu. Teluk Palu di malam hari dari Batu Gajah'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return renderOgCard(OG_PENGURUS)
}
