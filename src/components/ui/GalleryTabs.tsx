import Link from '@/components/ui/AppLink'

const TABS = [
  { href: '/galeri', label: 'Album' },
  { href: '/galeri/dokumentasi', label: 'Dokumentasi kegiatan' },
  { href: '/galeri/prestasi', label: 'Prestasi' },
  { href: '/galeri/mitra', label: 'Mitra dan sponsor' },
]

/** Tab antarhalaman galeri. Prestasi ada di sini juga, walau di navbar masuk menu "Inovasi". */
export function GalleryTabs({ current }: { current: string }) {
  return (
    <nav aria-label="Bagian galeri" className="flex flex-wrap border-b border-line">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.href === current ? 'page' : undefined}
          className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium ${t.href === current ? 'border-brand text-ink' : 'border-transparent text-ink-muted hover:text-link'}`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  )
}
