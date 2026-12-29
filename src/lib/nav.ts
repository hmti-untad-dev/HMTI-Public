/** Menu utama (maks. 6 item). Layanan tidak ada di sini karena sudah punya tombol "Ajukan layanan" di navbar dan tautan di footer. Isi dropdown "Kepengurusan" ditambah dinamis dari CMS (departemen & arsip periode). */
export type NavLink = { href: string; label: string; external?: boolean }
export type NavGroup = { label: string; href: string; items?: NavLink[] }

export const JTI_URL = 'https://jti.fatek.untad.ac.id/'

/** Tautan ke situs Jurusan Teknologi Informasi. Alamat diverifikasi dari situs JTI (2026-11-04). */
export const JTI_LINKS: NavLink[] = [
  { href: JTI_URL, label: 'Beranda JTI', external: true },
  { href: `${JTI_URL}kurikulum`, label: 'Kurikulum', external: true },
  { href: `${JTI_URL}dosen`, label: 'Dosen', external: true },
  { href: `${JTI_URL}fasilitas`, label: 'Fasilitas', external: true },
  { href: `${JTI_URL}kategori/himpunan`, label: 'Berita Himpunan di JTI', external: true },
  { href: `${JTI_URL}kategori/prestasi`, label: 'Prestasi mahasiswa', external: true },
]

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Tentang',
    href: '/tentang',
    items: [
      { href: '/tentang#siapa-kami', label: 'Siapa kami' },
      { href: '/tentang#visi-misi', label: 'Visi dan misi' },
      { href: '/tentang#lambang', label: 'Makna lambang' },
      { href: '/tentang#keanggotaan', label: 'Keanggotaan' },
      { href: '/tentang#struktur', label: 'Struktur organisasi' },
      { href: '/tentang#komunitas', label: 'Komunitas binaan' },
      { href: '/tentang#sejarah', label: 'Sejarah' },
      { href: '/tentang#mars', label: 'Mars HMTI UNTAD' },
      { href: '/tentang#dokumen', label: 'Dokumen' },
      { href: JTI_URL, label: 'Jurusan Teknologi Informasi', external: true },
    ],
  },
  { label: 'Kepengurusan', href: '/kepengurusan', items: [{ href: '/kepengurusan', label: 'Pengurus periode aktif' }] },
  {
    label: 'Kegiatan',
    href: '/kegiatan',
    items: [
      { href: '/kegiatan', label: 'Program kerja' },
      { href: '/berita', label: 'Berita' },
    ],
  },
  {
    label: 'Inovasi',
    href: '/riset',
    items: [
      { href: '/riset', label: 'Arsip riset' },
      { href: '/riset/karya', label: 'Karya' },
      { href: '/galeri/prestasi', label: 'Prestasi' },
    ],
  },
  {
    label: 'Galeri',
    href: '/galeri',
    items: [
      { href: '/galeri', label: 'Album foto' },
      { href: '/galeri/dokumentasi', label: 'Dokumentasi kegiatan' },
      { href: '/galeri/mitra', label: 'Mitra dan sponsor' },
    ],
  },
  { label: 'Kontak', href: '/kontak' },
]

/** Panjang alamat menu yang paling cocok dengan halaman ini; 0 bila tidak ada yang cocok. */
const matchLength = (g: NavGroup, pathname: string) =>
  Math.max(
    0,
    ...[g.href, ...(g.items ?? []).filter((it) => !it.external).map((it) => it.href.split(/[?#]/)[0])]
      .filter((h) => h !== '/' && (pathname === h || pathname.startsWith(`${h}/`)))
      .map((h) => h.length),
  )

/**
 * Grup aktif: halaman saat ini berada di bawah href grup atau salah satu itemnya (mis. /berita di bawah Kegiatan).
 * Yang paling spesifik menang: /galeri/prestasi milik Inovasi, bukan Galeri.
 */
export const isNavActive = (g: NavGroup, pathname: string) => {
  const own = matchLength(g, pathname)
  return own > 0 && NAV_GROUPS.every((o) => o.href === g.href || matchLength(o, pathname) <= own)
}

/** Daftar datar untuk footer; Layanan disisipkan sebelum Kontak. */
export const NAV_ITEMS = [
  { href: '/', label: 'Beranda' },
  ...NAV_GROUPS.flatMap(({ href, label }) => [...(href === '/kontak' ? [{ href: '/layanan', label: 'Layanan' }] : []), { href, label }]),
]

