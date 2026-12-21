import { NavHamburger, NavWrapper } from '@payloadcms/next/client'
import { Logout } from '@payloadcms/ui'
import type { ServerProps } from 'payload'

import { navGroups, type Permissions } from '@/lib/admin-groups'

import { AdminNavLinks } from './AdminNavLinks'

/** Menu samping: setiap bagian punya ikon dan halaman ringkasan sendiri. Menggantikan menu bawaan Payload. */
export function AdminNav({ payload, permissions }: ServerProps) {
  return (
    <NavWrapper baseClass="nav">
      <nav className="nav__wrap" aria-label="Menu admin">
        <AdminNavLinks groups={navGroups(payload, permissions as Permissions)} />
        <div className="nav__controls">
          <Logout />
        </div>
      </nav>
      <div className="nav__header">
        <div className="nav__header-content">
          <NavHamburger baseClass="nav" />
        </div>
      </div>
    </NavWrapper>
  )
}
