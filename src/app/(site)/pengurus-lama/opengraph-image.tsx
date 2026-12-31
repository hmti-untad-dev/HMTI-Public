import { OG_PENGURUS, OG_SIZE, renderOgCard } from '@/lib/og-card'

// Gambar pratinjau tautan form pengurus terdahulu. Naikkan versi bila desainnya diganti (lihat catatan di ../opengraph-image.tsx). Versi: 1.
export const alt = 'Dari Masa ke Masa: form untuk pengurus HMTI UNTAD terdahulu. Teluk Palu di malam hari dari Batu Gajah'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return renderOgCard(OG_PENGURUS)
}
