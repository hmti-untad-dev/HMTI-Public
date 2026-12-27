/** Logika tombol Kembali dan jejak halaman (breadcrumb). Murni, tanpa DOM, supaya bisa diuji. */

const trim = (path: string) => path.replace(/(.)\/+$/, '$1')

/** Halaman induk: /riset/karya/roa -> /riset/karya, /galeri -> /. */
export function parentPath(pathname: string): string {
  return trim(pathname).replace(/\/[^/]*$/, '') || '/'
}

const pathOf = (url: string | null) => {
  if (!url) return null
  try {
    return trim(new URL(url).pathname)
  } catch {
    return null
  }
}

/**
 * Jarak mundur (negatif) ke halaman situs terakhir yang alamatnya berbeda, atau 0 bila tidak ada (halaman dibuka
 * langsung dari WhatsApp, Google, dst.). Jangkar dan pilihan tahun di halaman yang sama dilewati, supaya sekali tekan
 * benar-benar pindah halaman. `urls` dari Navigation API, yang hanya memuat riwayat situs ini sendiri.
 */
export function backDelta(urls: readonly (string | null)[], index: number): number {
  const here = pathOf(urls[index] ?? null)
  for (let i = index - 1; i >= 0; i--) {
    const p = pathOf(urls[i])
    if (p === null) return 0
    if (p !== here) return i - index
  }
  return 0
}

const NAMES: Record<string, string> = {
  '/tentang': 'Tentang',
  '/kepengurusan': 'Kepengurusan',
  '/kegiatan': 'Kegiatan',
  '/berita': 'Berita',
  '/riset': 'Riset',
  '/riset/karya': 'Karya',
  '/galeri': 'Galeri',
  '/layanan': 'Layanan',
}

export type Crumb = { path: string; name: string }

/** Beranda sampai halaman ini. Ruas tengah tanpa nama menu memakai slug-nya yang dirapikan. */
export function breadcrumbs(pathname: string, title: string): Crumb[] {
  const parts = trim(pathname).split('/').filter(Boolean)
  const crumbs = parts.map((part, i) => {
    const path = `/${parts.slice(0, i + 1).join('/')}`
    const words = part.replace(/-/g, ' ')
    return { path, name: i === parts.length - 1 ? title : (NAMES[path] ?? words.charAt(0).toUpperCase() + words.slice(1)) }
  })
  return [{ path: '/', name: 'Beranda' }, ...crumbs]
}
