import type { Metadata } from 'next'

import { NotFoundView } from '@/components/status/NotFoundView'
import SiteLayout from './(site)/layout'

export const metadata: Metadata = {
  title: 'Halaman tidak ditemukan | HMTI UNTAD',
  robots: { index: false },
  icons: { icon: '/brand/hmti-logo-192.webp' },
}

/**
 * Alamat yang tidak cocok dengan rute mana pun. Situs dan admin punya layout akar sendiri-sendiri, jadi tanpa berkas ini
 * Next menampilkan 404 bawaannya yang polos. Juga dipakai gerbang admin (src/proxy.ts), sehingga /admin yang
 * disembunyikan tidak bisa dibedakan dari alamat ngawur.
 */
export default function GlobalNotFound() {
  return (
    <SiteLayout>
      <NotFoundView />
    </SiteLayout>
  )
}
