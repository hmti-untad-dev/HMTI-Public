'use client'

import { Link } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import { ChevronDown } from 'pixelarticons/react/ChevronDown.js'
import { useState } from 'react'

import { groupHref, type NavGroup } from '@/lib/admin-groups'

import { GroupIcon } from './dashboard/Icons'

const within = (path: string, href: string) => path === href || path.startsWith(`${href}/`)

export function AdminNavLinks({ groups }: { groups: NavGroup[] }) {
  const path = usePathname()
  const current = groups.find((g) => path === groupHref(g.key) || g.entities.some((e) => within(path, e.href)))?.key
  // Bagian yang sedang dibuka selalu terbentang, kecuali pengguna menutupnya sendiri.
  const [toggled, setToggled] = useState<Record<string, boolean>>({})

  return (
    <ul className="hm-nav">
      <li>
        <Link className="hm-nav__group" href="/admin" prefetch={false} aria-current={path === '/admin' ? 'page' : undefined}>
          <GroupIcon name="dasbor" />
          Dasbor
        </Link>
      </li>
      {groups.map((g) => {
        const open = toggled[g.key] ?? g.key === current
        const href = groupHref(g.key)
        return (
          <li key={g.key}>
            <div className={`hm-nav__row${g.key === current ? ' is-current' : ''}`}>
              <Link className="hm-nav__group" href={href} prefetch={false} aria-current={path === href ? 'page' : undefined}>
                <GroupIcon name={g.key} />
                {g.label}
              </Link>
              <button type="button" aria-expanded={open} aria-controls={`menu-${g.key}`} aria-label={`Menu ${g.label}`} onClick={() => setToggled((t) => ({ ...t, [g.key]: !open }))}>
                <ChevronDown aria-hidden="true" />
              </button>
            </div>
            <ul id={`menu-${g.key}`} hidden={!open}>
              {g.entities.map((e) => (
                <li key={e.slug}>
                  <Link className="hm-nav__link" id={`nav-${e.type === 'globals' ? 'global-' : ''}${e.slug}`} href={e.href} prefetch={false} aria-current={within(path, e.href) ? 'page' : undefined}>
                    {e.label}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}
