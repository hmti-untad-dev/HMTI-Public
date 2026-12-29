import type { ReactNode } from 'react'

import { KEANGGOTAAN_PER, TOTAL_AKTIF } from '@/content/keanggotaan'

export type Fact = { label: string; value: ReactNode; note?: string }

const BERDIRI = 2014
const nf = new Intl.NumberFormat('id-ID')

/**
 * Fakta singkat HMTI (berdiri, usia, anggota aktif, kabinet) untuk kepala halaman Tentang dan ringkasan di beranda.
 * Usia dihitung dari tahun periode aktif agar halaman tetap statis (Dies Natalis tiap 30 Mei).
 */
export function aboutFacts(period: { year?: number | null; cabinetName?: string | null } | null | undefined): Fact[] {
  const tahun = period?.year ?? new Date().getFullYear()
  const usia = tahun - BERDIRI
  return [
    { label: 'Berdiri', value: '30 Mei 2014', note: 'SK Rektor Universitas Tadulako' },
    { label: 'Usia', value: `${usia} tahun`, note: `Dies Natalis ke-${usia} pada ${tahun}` },
    { label: 'Anggota aktif', value: nf.format(TOTAL_AKTIF), note: `Biasa, Muda, dan Demisioner yang belum lulus, per ${KEANGGOTAAN_PER}` },
    {
      label: 'Kepengurusan',
      value: period?.cabinetName || `Periode ${tahun}`,
      note: period?.cabinetName ? `Periode ${tahun}` : undefined,
    },
  ]
}

/** Deretan fakta: 2 kolom di ponsel, 4 kolom di layar lebar, dipisah garis tipis. */
export function FactStrip({ facts, className = '' }: { facts: Fact[]; className?: string }) {
  return (
    <dl className={`grid grid-cols-2 border-t border-line lg:grid-cols-4 ${className}`}>
      {facts.map((f, i) => (
        <div
          key={f.label}
          className={`py-5 pr-4 ${i % 2 ? 'border-l border-line pl-4 sm:pl-6' : ''} ${i > 1 ? 'border-t border-line lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l lg:pl-6' : ''}`}
        >
          <dt className="text-xs font-semibold text-ink-muted">{f.label}</dt>
          <dd className="mt-1.5 font-display text-xl font-bold leading-tight sm:text-2xl">{f.value}</dd>
          {f.note && <dd className="mt-1 text-xs text-ink-muted">{f.note}</dd>}
        </div>
      ))}
    </dl>
  )
}
