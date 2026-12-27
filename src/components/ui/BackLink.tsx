'use client'

import { usePathname } from 'next/navigation'

import { backDelta, breadcrumbs, parentPath } from '@/lib/back'
import { breadcrumbLd } from '@/lib/schema'
import Link from './AppLink'
import { JsonLd } from './JsonLd'

const BASE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hmti-untad.com').replace(/\/$/, '')

type NavigationApi = { entries: () => { url: string | null }[]; currentEntry: { index: number } | null }

/**
 * "← Kembali" di atas judul halaman. Datang dari halaman lain di situs ini: mundur ke sana (posisi riwayat ikut).
 * Dibuka langsung, atau browser belum mendukung Navigation API: ke halaman induk. Tanpa JS tetap tautan biasa.
 * `title` sekaligus menghasilkan BreadcrumbList untuk mesin pencari.
 */
export function BackLink({ title, className = '' }: { title?: string; className?: string }) {
  const pathname = usePathname()
  const onClick = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const nav = (window as unknown as { navigation?: NavigationApi }).navigation
    const delta = nav?.currentEntry ? backDelta(nav.entries().map((x) => x.url), nav.currentEntry.index) : 0
    if (!delta) return
    e.preventDefault()
    window.history.go(delta)
  }
  return (
    <>
      <Link href={parentPath(pathname)} onClick={onClick} className={`group/back -ml-2 inline-flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-ink-muted transition-colors hover:text-link ${className}`}>
        <span aria-hidden="true" className="transition-transform duration-200 ease-out group-hover/back:-translate-x-1 motion-reduce:transition-none">
          ←
        </span>
        Kembali
      </Link>
      {title && <JsonLd data={breadcrumbLd(breadcrumbs(pathname, title), BASE)} />}
    </>
  )
}
