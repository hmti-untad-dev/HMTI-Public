import { PIXEL_ICONS, type PixelIconName } from '@/content/pixel-icons'

/** Ikon piksel Streamline (CC BY 4.0, lihat content/pixel-icons.ts). Warna mengikuti teks; dekoratif kecuali diberi label. */
export function PixelIcon({ name, className = 'size-6', label }: { name: PixelIconName; className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: PIXEL_ICONS[name] }}
    />
  )
}

/** Ikon tiap layanan berdasarkan slug. Layanan baru tanpa padanan tidak diberi ikon. */
export const SERVICE_ICON: Record<string, PixelIconName> = {
  'peminjaman-inventaris': 'box',
  penyuratan: 'envelope',
  'media-partner': 'announce',
  'kerja-sama': 'handshake',
  'jasa-website': 'code',
  konsultasi: 'help',
  'service-hardware': 'wrench',
  'jasa-design': 'palette',
}
