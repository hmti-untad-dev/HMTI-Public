import Link from '@/components/ui/AppLink'
import { getActivePeriod, getSiteSettings } from '@/lib/data'
import { MARS_JUDUL, MOTTO, SIAPA_KAMI, VISI_GBHO } from '@/content/tentang'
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
 * Ringkasan Tentang untuk beranda: perkenalan + foto sekretariat, visi periode aktif, lalu pintasan ke bagian
 * lengkap di /tentang (misi, fakta, sejarah ada di sana). Teks diambil dari src/content/tentang.ts supaya satu sumber.
 */
export async function AboutPreview() {
  const [settings, period] = await Promise.all([getSiteSettings(), getActivePeriod()])
  const visi = period?.vision || VISI_GBHO

  return (
    <Section id="tentang" title="Tentang Kami" action={{ href: '/tentang', label: 'Selengkapnya' }}>
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14 [&>*]:min-w-0">
        <div className="max-w-2xl">
          <p className="text-lg text-ink">{SIAPA_KAMI[0]}</p>
          {settings.tagline && <p className="mt-3 hidden text-ink-muted sm:block">{settings.tagline}</p>}
          <div className="mt-8 flex items-center gap-4 border-t border-line pt-6">
            <span className="shine shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/hmti-logo.webp" alt="Lambang HMTI UNTAD" width={56} height={56} className="block size-14 rounded-full" />
            </span>
            <div>
              <p className="text-xs font-semibold text-ink-muted">Semboyan</p>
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

      <div className="mt-12 border-t border-line pt-8">
        <h3 className="text-sm font-semibold text-ink-muted">Visi {period ? `periode ${period.year}` : ''}</h3>
        <p className="mt-3 max-w-4xl font-display text-2xl font-semibold italic leading-snug tracking-tight sm:text-3xl">{visi}</p>
        <Link href="/tentang#visi-misi" className="mt-3 inline-block text-sm font-medium text-link hover:underline">
          Baca misi lengkap →
        </Link>
      </div>

      {/* Pintasan ringkas: judul + satu baris, tanpa kartu tinggi. */}
      <Reveal as="ul" stagger className="mt-10 grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
        {JELAJAHI.map((j) => (
          <li key={j.href} className="border-b border-line sm:odd:border-r lg:border-r lg:last:border-r-0">
            <Link href={j.href} className="group flex h-full flex-col px-1 py-4 sm:px-4">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-display font-semibold group-hover:text-link">{j.title}</span>
                <span className="text-xs font-semibold text-link">{j.label}</span>
              </span>
              <span className="mt-1 hidden text-sm text-ink-muted sm:block">{j.text}</span>
            </Link>
          </li>
        ))}
      </Reveal>
    </Section>
  )
}
