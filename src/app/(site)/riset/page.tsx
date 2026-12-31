import type { Metadata } from 'next'
import Link from '@/components/ui/AppLink'

import { DigestCard } from '@/components/cards/DigestCard'
import { ResearchCard } from '@/components/cards/ResearchCard'
import { Container } from '@/components/ui/Container'
import { Empty } from '@/components/ui/Empty'
import { PageHeader } from '@/components/ui/PageHeader'
import { CensusSection } from '@/components/sections/CensusSection'
import { pickCensus } from '@/lib/census'
import { getCensuses, getDigests, getResearches } from '@/lib/data'
import { yearOf } from '@/lib/format'
import { RESEARCH_CATEGORIES } from '@/lib/research'

export const metadata: Metadata = {
  title: 'Arsip Riset',
  description: 'Arsip riset Departemen Riset, Inovasi, dan Karya HMTI UNTAD serta konten Digital Digest.',
  alternates: { canonical: '/riset' },
}

const PER_PAGE = 15
const DIGEST_GROUPS = [
  { type: 'edukasi', title: 'Edukasi teknologi' },
  { type: 'lomba', title: 'Info lomba' },
] as const

type Search = { kategori?: string | string[]; tahun?: string | string[]; cari?: string | string[]; page?: string | string[] }
const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) ?? ''

export default async function ResearchPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams
  const query = first(params.cari).trim().slice(0, 100)
  const category = RESEARCH_CATEGORIES.find((c) => c.value === first(params.kategori))
  const [all, digests, censuses] = await Promise.all([getResearches(), getDigests(), getCensuses()])

  // Pilihan tahun mengikuti isi arsip, jadi tahun baru muncul sendiri begitu ada riset, postingan, atau sensusnya.
  const years = [
    ...new Set([...all.map((r) => yearOf(r.publishedAt)), ...digests.map((d) => yearOf(d.date)), ...censuses.map((c) => String(c.year))]),
  ]
    .filter(Boolean)
    .sort()
    .reverse()
  const year = years.find((y) => y === first(params.tahun))
  const posts = digests.filter((d) => !year || yearOf(d.date) === year)
  const census = pickCensus(censuses, year)

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  // Dicocokkan juga tanpa spasi, supaya "openai" menemukan "Open AI".
  const matches = (title: string) => {
    const t = title.toLowerCase()
    return words.every((w) => t.includes(w) || t.replace(/\s+/g, '').includes(w))
  }
  const found = all.filter((r) => (!category || r.category === category.value) && (!year || yearOf(r.publishedAt) === year) && matches(r.title))
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE))
  const current = Math.min(pages, Math.max(1, Math.floor(Number(first(params.page))) || 1))
  const shown = found.slice((current - 1) * PER_PAGE, current * PER_PAGE)

  /** Alamat dengan filter saat ini, ditimpa `next`. Mengganti filter selalu kembali ke halaman 1. */
  const href = (next: { kategori?: string; tahun?: string; page?: number }) => {
    const { kategori, tahun } = { kategori: category?.value, tahun: year, ...next }
    const qs = new URLSearchParams()
    if (kategori) qs.set('kategori', kategori)
    if (tahun) qs.set('tahun', tahun)
    if (query) qs.set('cari', query)
    if (next.page && next.page > 1) qs.set('page', String(next.page))
    return qs.size ? `/riset?${qs}` : '/riset'
  }
  const chip = (active: boolean) => `flex min-h-11 items-center border px-3 text-sm ${active ? 'border-brand bg-brand text-on-brand' : 'border-line hover:border-brand'}`

  return (
    <>
      <PageHeader dither="kisi" eyebrow="Riset, Inovasi, dan Karya" title="Arsip Riset">
        Riset Departemen RINOYA dan konten Digital Digest HMTI UNTAD.
        {census && (
          <>
            {' '}
            <a href="#minat-mahasiswa" className="text-link hover:underline">
              Lihat minat mahasiswa ↓
            </a>
          </>
        )}{' '}
        <Link href="/riset/karya" className="text-link hover:underline">
          Lihat karya RINOYA →
        </Link>{' '}
        <Link href="/galeri/prestasi" className="text-link hover:underline">
          Lihat prestasi →
        </Link>
      </PageHeader>

      <Container className="py-12">
        <search className="space-y-5">
          <form action="/riset" className="flex w-full max-w-md items-end gap-2">
            {category && <input type="hidden" name="kategori" value={category.value} />}
            {year && <input type="hidden" name="tahun" value={year} />}
            <label className="block min-w-0 flex-1 text-sm font-medium">
              Cari judul riset
              <input
                key={query}
                type="search"
                name="cari"
                defaultValue={query}
                maxLength={100}
                className="mt-1.5 block h-11 w-full border border-line bg-surface px-3 text-base focus:border-brand"
              />
            </label>
            <button type="submit" className="h-11 bg-brand px-5 text-sm font-medium text-on-brand hover:bg-brand-strong">
              Cari
            </button>
          </form>
          <nav aria-label="Saring kategori" className="flex flex-wrap items-center gap-2">
            <span className="w-full text-sm font-medium sm:w-20">Kategori</span>
            <Link href={href({ kategori: undefined })} scroll={false} aria-current={!category ? 'page' : undefined} className={chip(!category)}>
              Semua
            </Link>
            {RESEARCH_CATEGORIES.map((c) => (
              <Link key={c.value} href={href({ kategori: c.value })} scroll={false} aria-current={category === c ? 'page' : undefined} className={chip(category === c)}>
                {c.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="Saring tahun" className="flex flex-wrap items-center gap-2">
            <span className="w-full text-sm font-medium sm:w-20">Tahun</span>
            <Link href={href({ tahun: undefined })} scroll={false} aria-current={!year ? 'page' : undefined} className={chip(!year)}>
              Semua
            </Link>
            {years.map((y) => (
              <Link key={y} href={href({ tahun: y })} scroll={false} aria-current={year === y ? 'page' : undefined} className={chip(year === y)}>
                {y}
              </Link>
            ))}
          </nav>
        </search>

        <div className="mt-8 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-bold">Riset</h2>
          <p className="text-sm text-ink-muted" role="status">
            {found.length} riset{query && ` untuk "${query}"`}
            {(query || category || year) && (
              <Link href="/riset" scroll={false} className="ml-3 text-link hover:underline">
                Hapus filter
              </Link>
            )}
          </p>
        </div>

        <div className="mt-5">
          {shown.length === 0 ? (
            <Empty>{query || category || year ? 'Tidak ada riset yang cocok. Coba kata lain atau hapus filter.' : 'Belum ada riset yang diterbitkan.'}</Empty>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((item) => (
                <li key={item.id}>
                  <ResearchCard item={item} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {pages > 1 && (
          <nav aria-label="Halaman riset" className="mt-8 flex items-center justify-between text-sm">
            {current > 1 ? (
              <Link href={href({ page: current - 1 })} className="text-link hover:underline">
                ← Sebelumnya
              </Link>
            ) : (
              <span />
            )}
            <span className="text-ink-muted">
              Halaman {current} dari {pages}
            </span>
            {current < pages ? (
              <Link href={href({ page: current + 1 })} className="text-link hover:underline">
                Berikutnya →
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </Container>

      {digests.length > 0 && (
        <section id="digital-digest" className="scroll-mt-28 border-t border-line bg-surface-alt">
          <Container className="py-12">
            <h2 className="font-display text-2xl font-bold">Digital Digest</h2>
            <p className="mt-1 text-ink-muted">Konten singkat seputar teknologi dan info lomba dari Instagram HMTI UNTAD.</p>
            {posts.length === 0 && <p className="mt-6 text-ink-muted">Belum ada postingan pada {year}.</p>}
            {DIGEST_GROUPS.map((g) => {
              const items = posts.filter((d) => d.type === g.type)
              if (!items.length) return null
              return (
                <div key={g.type} className="mt-8">
                  <h3 className="font-display text-lg font-semibold">{g.title}</h3>
                  <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((d) => (
                      <li key={d.id}>
                        <DigestCard item={d} />
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </Container>
        </section>
      )}

      {census && <CensusSection census={census} />}
    </>
  )
}
