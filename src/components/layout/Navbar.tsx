import Link from '@/components/ui/AppLink'

import { NAV_GROUPS, type NavGroup } from '@/lib/nav'
import { Container } from '../ui/Container'
import { Button } from '../ui/Button'
import { BrandLink } from './BrandLink'
import { Dissolve, Roll } from './Dissolve'
import { NavMenu } from './NavMenu'
import { ThemeToggle } from './ThemeToggle'

type Props = {
  orgName: string
  departments: { name: string; slug: string }[]
  archivedYears: number[]
  /** Menu Laporan keuangan baru muncul setelah ada laporan yang terbit. */
  hasReports: boolean
  /** Menu Minat mahasiswa baru muncul setelah ada sensus yang terbit. */
  hasCensus: boolean
}

/** Menyusun menu dari konfigurasi statis + data CMS (departemen dan arsip periode). */
function buildGroups({ departments, archivedYears, hasReports, hasCensus }: Omit<Props, 'orgName'>): NavGroup[] {
  return NAV_GROUPS.map((g) => {
    const items = g.items ?? []
    if (g.label === 'Tentang' && hasReports)
      return { ...g, items: [...items.filter((i) => !i.external), { href: '/tentang/keuangan', label: 'Laporan keuangan' }, ...items.filter((i) => i.external)] }
    if (g.label === 'Inovasi' && hasCensus) return { ...g, items: [...items, { href: '/riset#minat-mahasiswa', label: 'Minat mahasiswa' }] }
    if (g.label !== 'Kepengurusan') return g
    return {
      ...g,
      items: [
        ...items,
        ...departments.map((d) => ({ href: `/kepengurusan/${d.slug}`, label: d.name })),
        // Satu tautan saja untuk arsip; tahun lain dipilih lewat pemilih periode di halaman Kepengurusan.
        ...(archivedYears.length ? [{ href: `/kepengurusan?periode=${archivedYears[0]}`, label: 'Periode sebelumnya' }] : []),
      ],
    }
  })
}

/** Navigasi desktop = komponen client kecil (NavMenu); menu mobile memakai <details> tanpa JS. */
export function Navbar({ orgName, departments, archivedYears, hasReports, hasCensus }: Props) {
  const groups = buildGroups({ departments, archivedYears, hasReports, hasCensus })
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <Container className="flex h-16 items-stretch justify-between gap-2 min-[400px]:gap-4">
        <BrandLink orgName={orgName} />

        <NavMenu groups={groups} />

        <div className="flex items-stretch divide-x divide-line border-x border-line">
          {/* Ajakan utama situs: satu tombol terisi, selalu terlihat di layar lebar. */}
          <div className="hidden items-center px-3 sm:flex">
            <Button href="/layanan">Ajukan layanan</Button>
          </div>
          <ThemeToggle />
          {/* Sengaja tidak ada tombol login: pengurus masuk lewat alamat dari ADMIN_GATE_PATH (lib/admin-gate.ts). */}
          <details className="group lg:hidden">
            <summary className="dither flex h-16 cursor-pointer list-none items-center px-3 text-sm min-[400px]:px-4">
              <Dissolve w={66} />
              Menu
            </summary>
            {/* Panel selebar layar di bawah navbar; target sentuh minimal 44 px. */}
            <nav
              aria-label="Menu utama (mobile)"
              className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-surface-raised px-4 pb-6 pt-2 shadow-xl"
            >
              <Button href="/layanan" className="mb-2 mt-2 flex w-full py-3 text-base">
                Ajukan layanan
              </Button>
              <Link href="/" className="flex min-h-11 items-center px-3 text-base font-semibold hover:bg-brand-soft/50">
                Beranda
              </Link>
              {groups.map((g) => (
                <div key={g.label} className="mt-1 border-t border-line pt-1">
                  <Link href={g.href} className="flex min-h-11 items-center px-3 text-base font-semibold hover:bg-brand-soft/50">
                    {g.label}
                  </Link>
                  {g.items && g.items.length > 1 && (
                    <ul className="mb-2 ml-3 grid border-l border-line pl-2 sm:grid-cols-2">
                      {g.items.map((item) => (
                        <li key={item.href + item.label}>
                          <Link
                            href={item.href}
                            {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                            className="flex min-h-11 items-center px-3 text-sm text-ink-muted hover:bg-brand-soft/50 hover:text-ink"
                          >
                            {item.label}
                            {item.external && ' ↗'}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </nav>
          </details>
        </div>
      </Container>
    </header>
  )
}
