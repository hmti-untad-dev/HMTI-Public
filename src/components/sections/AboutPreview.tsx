import Link from '@/components/ui/AppLink'
import { getActivePeriod, getSiteSettings } from '@/lib/data'
import { pad } from '@/lib/format'
import { MARS_JUDUL, MISI_GBHO, MOTTO, SIAPA_KAMI, VISI_GBHO } from '@/content/tentang'
import { aboutFacts, FactStrip } from '../ui/FactStrip'
import { Reveal } from '../ui/Reveal'
import { LAB_OBJECTS, VisionScanner } from '../ui/VisionScanner'
import { Section } from '../ui/Section'

/** Pintasan ke bagian lengkap di halaman Tentang. */
const JELAJAHI = [
  {
    href: '/tentang#sejarah',
    label: 'Sejak 2014',
    title: 'Sejarah',
    text: 'Lahir dari inisiatif angkatan 2012, resmi berdiri lewat SK Rektor pada 30 Mei 2014.',
  },
  {
    href: '/tentang#lambang',
    label: '8 unsur',
    title: 'Makna lambang',
    text: 'Lingkaran, warna, USB, sinyal, open source, dan satelit. Klik tiap bagian untuk menjelajah.',
  },
  {
    href: '/tentang#mars',
    label: 'Dengarkan',
    title: MARS_JUDUL,
    text: 'Putar mars himpunan lengkap dengan lirik yang mengikuti lagu.',
  },
  {
    href: '/tentang#struktur',
    label: '4 badan',
    title: 'Struktur organisasi',
    text: 'Dewan Eksekutif, BPO, DPA, dan komunitas binaan beserta hubungannya.',
  },
]

/**
 * Ringkasan Tentang untuk beranda: perkenalan + foto sekretariat, fakta singkat, visi-misi periode aktif,
 * lalu pintasan ke bagian lengkap di /tentang. Teks diambil dari src/content/tentang.ts supaya satu sumber.
 */
export async function AboutPreview() {
  const [settings, period] = await Promise.all([getSiteSettings(), getActivePeriod()])
  const visi = period?.vision || VISI_GBHO
  const misi = period?.missions?.length ? period.missions.map((m) => m.text) : MISI_GBHO

  return (
    <Section id="tentang" eyebrow="Tentang" title="Tentang Kami" action={{ href: '/tentang', label: 'Selengkapnya' }}>
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14 [&>*]:min-w-0">
        <div className="max-w-2xl">
          <p className="text-lg text-ink">{SIAPA_KAMI[0]}</p>
          {settings.tagline && <p className="mt-3 text-ink-muted">{settings.tagline}</p>}
          <div className="mt-8 flex items-center gap-4 border-t border-line pt-6">
            <span className="shine shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/hmti-logo.webp" alt="Lambang HMTI UNTAD" width={56} height={56} className="block size-14 rounded-full" />
            </span>
            <div>
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-ink-muted">Semboyan</p>
              <p className="font-display text-2xl font-bold leading-tight text-link sm:text-3xl">{settings.motto || MOTTO}</p>
            </div>
          </div>
        </div>
        <VisionScanner
          src="/brand/lab-informatika.webp"
          alt="Gedung Laboratorium Informatika Universitas Tadulako, tempat sekretariat HMTI UNTAD"
          width={611}
          height={348}
          objects={LAB_OBJECTS}
          caption="Laboratorium Informatika, sekretariat HMTI UNTAD"
        />
      </div>

      <FactStrip facts={aboutFacts(period)} className="mt-12 border-b" />

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <div>
          <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-ink-muted">Visi</h3>
          <p className="mt-3 font-serif text-2xl italic leading-snug sm:text-3xl">{visi}</p>
        </div>
        <div>
          <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-ink-muted">Misi</h3>
          <ol className="mt-3 divide-y divide-line border-y border-line">
            {misi.map((m, i) => (
              <li key={m} className="flex gap-4 py-3.5">
                <span className="font-serif text-lg italic text-link">{pad(i + 1)}</span>
                <span>{m}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <h3 className="mt-14 font-mono text-xs uppercase tracking-[0.25em] text-ink-muted">Jelajahi lebih dalam</h3>
      <Reveal as="ul" stagger className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {JELAJAHI.map((j) => (
          <li key={j.href}>
            <Link
              href={j.href}
              className="group flex h-full flex-col border border-line bg-surface-raised p-5 transition-colors hover:border-brand focus-visible:border-brand"
            >
              <span className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-link">{j.label}</span>
              <span className="mt-2 font-display text-lg font-semibold">{j.title}</span>
              <span className="mt-1.5 text-sm text-ink-muted">{j.text}</span>
              <span className="mt-auto pt-4 text-sm font-medium text-link">
                Buka <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">→</span>
              </span>
            </Link>
          </li>
        ))}
      </Reveal>
    </Section>
  )
}
