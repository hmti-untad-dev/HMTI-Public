import type { CSSProperties } from 'react'

import { Dissolve, Roll } from '@/components/layout/Dissolve'
import { Reveal } from '@/components/ui/Reveal'
import { getCommunities, mediaOf } from '@/lib/data'
import type { Community } from '@/payload-types'

/** Baris "tahun | nama | catatan" dari field Angkatan. Baris yang tidak sesuai format dilewati. */
function parseTimeline(text?: string | null) {
  return (text ?? '')
    .split('\n')
    .map((line) => line.split('|').map((part) => part.trim()))
    .filter((parts) => parts.length >= 2 && parts[0] && parts[1])
    .map(([year, name, note]) => ({ year, name, note: note || null }))
}

/** Baris "judul | link" dari field Karya dan proyek. Hanya tautan http(s) yang ditampilkan. */
function parseWorks(text?: string | null) {
  return (text ?? '')
    .split('\n')
    .map((line) => line.split('|').map((part) => part.trim()))
    .filter(([title, href]) => title && /^https?:\/\//i.test(href ?? ''))
    .map(([title, href]) => ({ title, href }))
}

const splitList = (text?: string | null) => (text ?? '').split(',').map((s) => s.trim()).filter(Boolean)

function linksOf(c: Community) {
  return [
    { label: 'Situs web', href: c.website },
    { label: 'Instagram', href: c.instagram },
    { label: 'Discord', href: c.discord },
    { label: 'LinkedIn', href: c.linkedin },
    { label: 'GitHub', href: c.github },
    { label: 'Email', href: c.email ? `mailto:${c.email}` : null },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href))
}

/**
 * Komunitas binaan HMTI UNTAD (koleksi Komunitas di admin). Tiap komunitas: petak biru berisi logo (logo putih
 * terbaca di kedua tema), penjelasan, materi, perjalanan angkatan, siapa yang bisa bergabung, dan tautan resmi.
 * Tidak dirender bila belum ada komunitas yang lengkap.
 */
export async function Communities() {
  const communities = await getCommunities()
  if (communities.length === 0) return null

  return (
    <div className="space-y-12">
      {communities.map((c) => {
        const logo = mediaOf(c.logo)
        const timeline = parseTimeline(c.timeline)
        const works = parseWorks(c.works)
        const links = linksOf(c)
        const focus = splitList(c.focus)
        const benefits = splitList(c.benefits)
        const alumniAt = splitList(c.alumniAt)
        const photos = (c.photos ?? [])
          .map((p) => ({ img: mediaOf(p.image), caption: p.caption }))
          .filter((p): p is { img: NonNullable<typeof p.img>; caption: typeof p.caption } => Boolean(p.img?.url))
        const facts = [
          { label: 'Manfaat bergabung', value: benefits.join(' · ') },
          { label: 'Siapa yang bisa bergabung', value: c.audience },
          { label: 'Cara bergabung', value: c.howToJoin },
        ].filter((f) => f.value)
        return (
          <article key={c.id} className="border-t border-line pt-8">
            <header className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-full shrink-0 items-center justify-center bg-brand px-5 sm:w-64">
                {logo?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo.url} alt={`Logo ${c.name}`} width={logo.width ?? 765} height={logo.height ?? 150} loading="lazy" decoding="async" className={`h-auto w-auto max-w-full ${(logo.width ?? 765) < (logo.height ?? 150) * 2 ? 'max-h-[4.25rem]' : 'max-h-11'}`} />
                ) : (
                  <span className="font-display text-xl font-bold text-on-brand">{c.name}</span>
                )}
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-2xl font-bold">{c.name}</h3>
                {c.tagline && <p className="text-sm text-ink-muted">{c.tagline}</p>}
                {links.length > 0 && (
                  <ul className="mt-1 flex flex-wrap gap-x-4">
                    {links.map((l) => (
                      <li key={l.label}>
                        <a
                          href={l.href}
                          {...(l.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                          className="inline-flex min-h-11 items-center text-sm font-medium text-link underline decoration-line underline-offset-4 hover:decoration-current"
                        >
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </header>

            <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
              <div className="min-w-0">
                <p className="max-w-[68ch]">{c.description}</p>
                {focus.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Yang dipelajari">
                    {focus.map((f) => (
                      <li key={f} className="border border-line bg-surface-raised px-2.5 py-1 text-sm">
                        {f}
                      </li>
                    ))}
                  </ul>
                )}
                {works.length > 0 && (
                  <section aria-labelledby={`karya-${c.id}`} className="mt-6">
                    <h4 id={`karya-${c.id}`} className="text-sm font-semibold text-ink-muted">
                      Karya dan proyek
                    </h4>
                    <ul className="mt-1">
                      {works.map((w) => (
                        <li key={w.href}>
                          <a href={w.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-medium text-link underline decoration-line underline-offset-4 hover:decoration-current">
                            {w.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {alumniAt.length > 0 && (
                  <section aria-labelledby={`alumni-${c.id}`} className="mt-6 border border-brand bg-brand-soft/40 p-4 sm:p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h4 id={`alumni-${c.id}`} className="font-display text-lg font-bold leading-tight">
                        Alumni berkarier dan magang di
                      </h4>
                      <p className="shrink-0 font-mono text-sm font-semibold tabular-nums text-link">{alumniAt.length} tempat</p>
                    </div>
                    <Reveal as="ul" stagger className="mt-3 flex flex-wrap gap-1.5">
                      {alumniAt.map((a, i) => (
                        <li key={a} style={{ '--i': i } as CSSProperties} className="dither border border-line bg-surface px-2.5 py-1 text-sm font-medium transition-colors duration-300 hover:border-brand">
                          <Dissolve w={Math.round(24 + a.length * 7.5)} h={30} />
                          <Roll>{a}</Roll>
                        </li>
                      ))}
                    </Reveal>
                  </section>
                )}
              </div>

              <div className="min-w-0">
                {timeline.length > 0 && (
                  <>
                    <h4 className="text-sm font-semibold text-ink-muted">{c.timelineTitle || 'Perjalanan angkatan'}</h4>
                    <ol className="mt-2 grid grid-cols-3 border-l border-t border-line sm:grid-cols-4">
                      {timeline.map((t) => (
                        <li key={t.year + t.name} title={t.note ?? undefined} className="dither border-b border-r border-line px-3 py-2 transition-shadow duration-300 hover:shadow-[inset_0_-2px_0_var(--color-link)]">
                          <Dissolve w={120} h={56} />
                          <p className="relative font-mono text-xs font-semibold tabular-nums text-link">{t.year}</p>
                          <p className="text-sm font-semibold leading-tight">
                            <Roll wrap>{t.name}</Roll>
                          </p>
                        </li>
                      ))}
                    </ol>
                  </>
                )}
                {facts.length > 0 && (
                  <dl className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                    {facts.map((f, i) => (
                      <div key={f.label} className={i === 0 ? 'sm:col-span-2' : undefined}>
                        <dt className="text-sm font-semibold text-ink-muted">{f.label}</dt>
                        <dd className="mt-0.5 text-sm">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </div>

            {photos.length > 0 && (
              <figure className="mt-8">
                <ul className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-6 sm:overflow-visible sm:px-0">
                  {photos.map(({ img, caption }) => (
                    <li key={img.id} className="w-36 shrink-0 snap-start sm:w-auto">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.sizes?.card?.url ?? img.url ?? ''}
                        alt={img.alt ?? caption ?? `Kegiatan ${c.name}`}
                        width={400}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="aspect-square w-full object-cover"
                      />
                    </li>
                  ))}
                </ul>
                <figcaption className="mt-2 text-sm text-ink-muted">
                  Kegiatan {c.name}: {[...new Set(photos.map((p) => p.caption).filter(Boolean))].join(', ').toLowerCase()}.
                </figcaption>
              </figure>
            )}
          </article>
        )
      })}
    </div>
  )
}
