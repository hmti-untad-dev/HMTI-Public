import type { ReactNode } from 'react'

import Link from '@/components/ui/AppLink'
import { Container } from '@/components/ui/Container'
import { DitherField } from '@/components/ui/DitherField'
import { PixelDigits } from './PixelDigits'

const PLACES = [
  { href: '/kegiatan', label: 'Kegiatan', about: 'Program kerja dan arsipnya' },
  { href: '/galeri', label: 'Galeri', about: 'Album foto tiap tahun' },
  { href: '/layanan', label: 'Layanan', about: 'Peminjaman, surat, dan jasa' },
  { href: '/kontak', label: 'Kontak', about: 'Tanya pengurus langsung' },
]

/** Kerangka halaman 404 dan galat: angka piksel, penjelasan, tindakan, lalu empat tujuan lain. */
export function StatusView({ code, title, text, actions }: { code: string; title: string; text: string; actions: ReactNode }) {
  return (
    <div className="relative isolate">
      <DitherField shape="kabut" className="inset-x-0 bottom-0 h-48" />
      <Container className="grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-20">
        <div>
          <PixelDigits code={code} className="w-full max-w-[30rem]" />
          <h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-[46ch] text-lg text-ink-muted">{text}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">{actions}</div>
        </div>
        <nav aria-label="Halaman lain">
          <p className="mb-2 text-sm font-semibold text-ink-muted">Mungkin yang kamu cari</p>
          <ul className="divide-y divide-line border-y border-line">
            {PLACES.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="flex min-h-16 items-baseline justify-between gap-4 py-4 transition-colors hover:text-link">
                  <span className="font-display text-xl font-bold">{p.label}</span>
                  <span className="text-right text-sm text-ink-muted">{p.about}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </div>
  )
}
