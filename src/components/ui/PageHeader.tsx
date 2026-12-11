import type { ReactNode } from 'react'

import { Container } from './Container'
import { type Fact, FactStrip } from './FactStrip'

/**
 * Judul halaman dalam (non-beranda). Isinya masuk berurutan saat halaman dibuka ([data-enter] di globals.css),
 * label kecilnya teks biasa (tanpa kapital renggang).
 * `facts` (opsional) menampilkan deretan fakta singkat di bawah judul, mis. tahun berdiri dan jumlah anggota.
 */
export function PageHeader({ eyebrow, title, children, facts }: { eyebrow?: string; title: string; children?: ReactNode; facts?: Fact[] }) {
  return (
    <header className={`border-b border-line bg-surface-alt ${facts?.length ? 'pt-12' : 'py-12'}`}>
      <Container>
        <div data-enter>
          {eyebrow && (
            <p className="text-sm font-semibold text-link">{eyebrow}</p>
          )}
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
          {children && <div className="mt-4 max-w-2xl text-lg text-ink-muted">{children}</div>}
        </div>
        {facts?.length ? (
          <div data-enter>
            <FactStrip facts={facts} className="mt-10" />
          </div>
        ) : null}
      </Container>
    </header>
  )
}
