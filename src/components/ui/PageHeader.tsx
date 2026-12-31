import type { ReactNode } from 'react'

import type { FieldShape } from '@/lib/dither'

import { BackLink } from './BackLink'
import { Container } from './Container'
import { DitherField } from './DitherField'
import { type Fact, FactStrip } from './FactStrip'

/**
 * Judul halaman dalam (non-beranda), didahului tombol Kembali. Isinya masuk berurutan saat halaman dibuka ([data-enter] di globals.css),
 * label kecilnya teks biasa (tanpa kapital renggang).
 * `dither` = bentuk gradasi di kanan atas, satu bentuk per menu supaya tiap bagian situs punya suasana sendiri.
 * `facts` (opsional) menampilkan deretan fakta singkat di bawah judul, mis. tahun berdiri dan jumlah anggota.
 */
export function PageHeader({ eyebrow, title, children, facts, dither }: { eyebrow?: string; title: string; children?: ReactNode; facts?: Fact[]; dither?: FieldShape }) {
  return (
    <header className={`relative isolate border-b border-line bg-surface-alt ${facts?.length ? 'pt-5' : 'pb-12 pt-5'}`}>
      {dither && <DitherField shape={dither} reveal />}
      <Container>
        <BackLink title={title} className="mb-3" />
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
