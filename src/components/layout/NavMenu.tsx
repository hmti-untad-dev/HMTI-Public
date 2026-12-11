'use client'

import Link from '@/components/ui/AppLink'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import type { NavGroup } from '@/lib/nav'
import { Dissolve, Roll, Ticks, cellWidth } from './Dissolve'

/**
 * Menu desktop: buka dengan hover (jeda tutup singkat), fokus keyboard, atau klik (layar sentuh).
 * Esc menutup dan mengembalikan fokus. Efek sapuan dither ada di CSS (.dither).
 */
export function NavMenu({ groups }: { groups: NavGroup[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const root = useRef<HTMLElement>(null)
  const pathname = usePathname()
  // Grup aktif: halaman saat ini berada di bawah href grup atau salah satu itemnya (mis. /berita di bawah Kegiatan).
  const isActive = (g: NavGroup) =>
    [g.href, ...(g.items ?? []).filter((it) => !it.external).map((it) => it.href.split(/[?#]/)[0])].some(
      (h) => h !== '/' && (pathname === h || pathname.startsWith(`${h}/`)),
    )

  const hold = (i: number) => {
    window.clearTimeout(timer.current)
    setOpen(i)
  }
  const release = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(null), 140)
  }

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(null)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  return (
    <nav
      ref={root}
      aria-label="Menu utama"
      className="hidden items-stretch divide-x divide-line border-l border-line lg:flex"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open !== null) {
          setOpen(null)
          ;(document.activeElement as HTMLElement | null)?.blur()
        }
      }}
    >
      {groups.map((g, i) => {
        const hasMenu = Boolean(g.items && g.items.length > 1)
        const isOpen = open === i
        const active = isActive(g)
        const wide = (g.items?.length ?? 0) > 7
        return (
          <div
            key={g.label}
            className="relative flex"
            onMouseEnter={() => hasMenu && hold(i)}
            onMouseLeave={release}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(null)
            }}
          >
            <Link
              href={g.href}
              aria-haspopup={hasMenu ? 'menu' : undefined}
              aria-expanded={hasMenu ? isOpen : undefined}
              data-open={isOpen}
              aria-current={active ? 'page' : undefined}
              onFocus={() => hasMenu && hold(i)}
              onClick={() => setOpen(null)}
              className="dither relative inline-flex items-center px-4 text-sm font-semibold text-ink-muted hover:text-ink aria-expanded:text-ink aria-[current=page]:text-ink aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-4 aria-[current=page]:after:bottom-0 aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-link"
            >
              <Dissolve w={cellWidth(g.label)} />
              <Roll>{g.label}</Roll>
              {hasMenu && <Ticks />}
            </Link>

            {hasMenu && (
              <div
                role="menu"
                aria-label={g.label}
                data-open={isOpen}
                className={`absolute left-[-1px] top-full z-50 transition-[opacity,transform,visibility] duration-200 ${
                  isOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0'
                }`}
              >
                <ul
                  className={`grid gap-px border border-line bg-line shadow-xl ${wide ? 'w-[30rem] grid-cols-2 [&>li:last-child:nth-child(odd)]:col-span-2' : 'w-64'}`}
                >
                  {g.items!.map((item) => (
                    <li key={item.href + item.label} className="bg-surface-raised">
                      <Link
                        href={item.href}
                        role="menuitem"
                        tabIndex={isOpen ? 0 : -1}
                        {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        onClick={() => setOpen(null)}
                        className="dither flex min-h-11 items-center justify-between gap-3 px-4 py-2.5 text-sm text-ink"
                      >
                        {isOpen && <Dissolve w={wide ? 240 : 256} h={44} />}
                        <Roll>{item.label}</Roll>
                        {item.external && (
                          <svg viewBox="0 0 12 12" className="size-3 text-ink-muted" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
                            <path d="M4 2h6v6M10 2 3 9" />
                          </svg>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )
      })}
    </nav>
  )
}
