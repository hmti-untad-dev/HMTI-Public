import Link from '@/components/ui/AppLink'
import { getWorks, mediaOf } from '@/lib/data'
import { statusLabel } from '@/lib/works'
import { Img } from '../ui/Img'

/** Karya berupa website/sistem yang pantas jadi contoh di halaman Jasa Website (karya IoT tidak ikut). */
const SLUGS = ['sibersih', 'website-hmti-untad', 'kabelota']

/** Pratinjau tipis karya di /layanan/jasa-website. Seluruh strip satu tautan ke /riset/karya. */
export async function WebWorksStrip() {
  const all = await getWorks()
  const works = SLUGS.flatMap((slug) => all.find((w) => w.slug === slug) ?? [])
  if (works.length === 0) return null
  return (
    <section aria-labelledby="contoh-judul" className="max-w-3xl">
      <Link href="/riset/karya" className="group block">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="contoh-judul" className="font-display text-2xl font-bold">
            Website buatan kami
          </h2>
          <span className="text-sm font-semibold text-link group-hover:underline">Lihat semua karya →</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
          {works.map((w) => (
            <div key={w.id} className="block min-w-0">
              <Img media={mediaOf(w.cover)} label={w.name} className="aspect-[16/10] w-full border border-line group-hover:border-brand" />
              <span className="mt-2 block text-sm font-semibold leading-snug">{w.name}</span>
              <span className="block text-xs text-ink-muted">{statusLabel(w.status)}</span>
            </div>
          ))}
        </div>
      </Link>
    </section>
  )
}
