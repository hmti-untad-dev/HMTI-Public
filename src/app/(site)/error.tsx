'use client'

import { useEffect } from 'react'

import { StatusView } from '@/components/status/StatusView'
import { Button } from '@/components/ui/Button'

/** Galat saat merender halaman; navbar dan footer tetap ada. Rinciannya hanya ke konsol/log server. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error])
  return (
    <StatusView
      code="500"
      title="Halaman gagal dimuat"
      text="Kesalahannya ada di situs kami, bukan di perangkatmu. Coba muat sekali lagi. Kalau masih gagal, kabari pengurus lewat halaman Kontak."
      actions={
        <>
          <button type="button" onClick={reset} className="inline-flex min-h-11 items-center bg-brand px-4 text-sm font-medium text-on-brand transition-colors hover:bg-brand-strong">
            Coba lagi
          </button>
          <Button href="/" variant="outline">
            Ke beranda
          </Button>
          {error.digest && <span className="w-full font-mono text-xs text-ink-muted">Kode laporan: {error.digest}</span>}
        </>
      }
    />
  )
}
