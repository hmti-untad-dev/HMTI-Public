# Karya RINOYA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Halaman `/riset/karya` (daftar) dan `/riset/karya/[slug]` (detail) yang diisi dari collection Payload `works`, plus bagian Karya di beranda dan dropdown menu Riset.

**Architecture:** Collection `works` (draft/terbit, Humas & Sekretaris) dibaca lewat `getWorks`/`getWork` di `src/lib/data.ts`. Logika murni (label status, urutan, "karya lain", validasi tautan dan slug) ada di `src/lib/works.ts` dan diuji dengan `node:test`. Tampilan memakai komponen yang sudah ada (`PageHeader`, `Section`, `Container`, `Img`, `Empty`).

**Tech Stack:** Next.js 16 App Router (server components), Payload 3.96 + SQLite, Tailwind 4, `node:test` via `tsx`.

Spec: `docs/superpowers/specs/2026-12-23-karya-rinoya-design.md`.

Aturan proyek yang berlaku di semua tugas:
- Tidak ada nama tim, NIM, email pribadi, atau nomor HP di data maupun halaman.
- Foto bersudut kotak (tanpa `rounded`).
- **Commit hanya setelah pengguna bilang "Ya, commit"; jangan push; tanpa atribusi Claude.** Langkah commit di bawah
  dikumpulkan jadi satu di Task 10.
- Collection otomatis dibungkus `withRevalidate` lewat `.map(withRevalidate)` di `payload.config.ts`.

---

## File Structure

| File | Tanggung jawab |
|---|---|
| Create `src/lib/works.ts` | Label status, urutan, karya lain, validasi `https://`, slug terlarang riset |
| Create `src/lib/works.test.ts` | Uji unit untuk `works.ts` |
| Create `src/collections/Works.ts` | Collection `works` |
| Modify `src/collections/Researches.ts` | Tolak slug `karya` |
| Modify `src/payload.config.ts` | Daftarkan `Works` |
| Modify `src/payload-types.ts` | Regenerasi (`Work`) |
| Modify `src/lib/data.ts` | `getWorks`, `getWork`, `hasCensus` di `getNavData` |
| Create `src/components/cards/WorkCard.tsx` | Kartu karya |
| Create `src/app/(site)/riset/karya/page.tsx` | Daftar |
| Create `src/app/(site)/riset/karya/[slug]/page.tsx` | Detail |
| Create `src/components/sections/WorksPreview.tsx` | Bagian beranda |
| Modify `src/app/(site)/page.tsx` | Pasang `WorksPreview` |
| Modify `src/lib/nav.ts`, `src/components/layout/Navbar.tsx`, `src/app/(site)/layout.tsx` | Dropdown Riset |
| Modify `src/app/(site)/riset/page.tsx` | Tautan ke Karya |
| Script sementara `scripts/tmp-isi-karya.ts` | Isi awal 6 karya + gambar (dihapus setelah dipakai) |

---

### Task 1: Logika murni `works.ts` (TDD)

**Files:** Create `src/lib/works.ts`, Test `src/lib/works.test.ts`

- [ ] **Step 1: Tulis tes yang gagal**

```ts
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { httpsUrlError, otherWorks, researchSlugError, sortWorks, statusLabel, WORK_STATUSES } from './works'

test('statusLabel: nilai dikenal → label, tak dikenal → kosong', () => {
  assert.equal(statusLabel('uji-coba'), 'Uji coba')
  assert.equal(statusLabel('aktif'), 'Aktif')
  assert.equal(statusLabel('lain'), '')
  assert.equal(statusLabel(null), '')
  assert.equal(WORK_STATUSES.length, 6)
})

test('sortWorks: order kecil dulu, seri diurut nama', () => {
  const out = sortWorks([
    { name: 'SiBersih', order: 6 },
    { name: 'Kabelota', order: 3 },
    { name: 'ROA', order: 3 },
    { name: 'Tanpa urutan', order: null },
  ])
  assert.deepEqual(out.map((w) => w.name), ['Tanpa urutan', 'Kabelota', 'ROA', 'SiBersih'])
})

test('otherWorks: tanpa karya yang dibuka, maks. 3', () => {
  const list = [1, 2, 3, 4, 5].map((id) => ({ id }))
  assert.deepEqual(otherWorks(list, 2).map((w) => w.id), [1, 3, 4])
  assert.deepEqual(otherWorks([{ id: 1 }], 1), [])
})

test('httpsUrlError: kosong boleh, harus https://', () => {
  assert.equal(httpsUrlError(''), true)
  assert.equal(httpsUrlError(undefined), true)
  assert.equal(httpsUrlError('https://kabelota-bridge.com'), true)
  assert.equal(httpsUrlError('http://contoh.id'), 'Tautan harus diawali https://')
  assert.equal(httpsUrlError('javascript:alert(1)'), 'Tautan harus diawali https://')
})

test('researchSlugError: slug "karya" ditolak', () => {
  assert.equal(researchSlugError('mimbar-akbar'), true)
  assert.equal(researchSlugError('karya'), 'Slug ini dipakai halaman Karya.')
  assert.equal(researchSlugError(' Karya '), 'Slug ini dipakai halaman Karya.')
})
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx tsx --test src/lib/works.test.ts`
Expected: FAIL, `Cannot find module './works'`.

- [ ] **Step 3: Implementasi**

```ts
/** Karya RINOYA: status produk dan aturan kecil yang dipakai collection dan halaman. */
export const WORK_STATUSES = [
  { value: 'dikembangkan', label: 'Dalam pengembangan' },
  { value: 'prototipe', label: 'Prototipe' },
  { value: 'uji-coba', label: 'Uji coba' },
  { value: 'dijadwalkan', label: 'Dijadwalkan rilis' },
  { value: 'aktif', label: 'Aktif' },
  { value: 'nonaktif', label: 'Tidak aktif lagi' },
] as const

export const statusLabel = (value?: string | null) => WORK_STATUSES.find((s) => s.value === value)?.label ?? ''

/** Urutan tampil: `order` kecil dulu (kosong = 0), seri diurut nama. */
export const sortWorks = <T extends { name: string; order?: number | null }>(list: readonly T[]): T[] =>
  [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name, 'id'))

/** Karya lain untuk halaman detail: tanpa yang sedang dibuka, maksimal 3. */
export const otherWorks = <T extends { id: number }>(list: readonly T[], currentId: number, max = 3): T[] =>
  list.filter((w) => w.id !== currentId).slice(0, max)

/** Validasi Payload: tautan opsional, tapi bila diisi wajib https:// (juga menolak javascript:). */
export const httpsUrlError = (value: unknown): true | string =>
  !value || (typeof value === 'string' && value.trim().startsWith('https://')) || 'Tautan harus diawali https://'

/** `/riset/karya` rute statis, jadi riset ber-slug "karya" tidak bisa dibuka. */
export const researchSlugError = (value: unknown): true | string =>
  typeof value === 'string' && value.trim().toLowerCase() === 'karya' ? 'Slug ini dipakai halaman Karya.' : true
```

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npx tsx --test src/lib/works.test.ts`
Expected: PASS 5/5.

### Task 2: Collection `works` + slug riset

**Files:** Create `src/collections/Works.ts`; Modify `src/collections/Researches.ts:21`, `src/payload.config.ts`

- [ ] **Step 1: Buat collection**

```ts
import type { CollectionConfig } from 'payload'
import { hasRole, publishedOrStaff } from '../access'
import { tidySlug } from '../lib/slug'
import { httpsUrlError, WORK_STATUSES } from '../lib/works'

/** Produk digital Departemen RINOYA bersama mitra. Tampil di /riset/karya. Tanpa data tim pengembang. */
export const Works: CollectionConfig = {
  slug: 'works',
  typescript: { interface: 'Work' },
  labels: { singular: 'Karya', plural: 'Karya' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'status', 'featured', 'order', '_status'],
    group: 'Konten',
    description: 'Produk digital RINOYA. Jangan isi nama tim, NIM, email, atau nomor HP.',
  },
  versions: { drafts: true },
  defaultSort: 'order',
  access: {
    read: publishedOrStaff,
    create: hasRole('humas', 'sekretaris'),
    update: hasRole('humas', 'sekretaris'),
    delete: hasRole('humas', 'sekretaris'),
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nama karya', required: true },
    { name: 'slug', type: 'text', label: 'Slug', required: true, unique: true, index: true, hooks: { beforeValidate: [tidySlug] }, admin: { description: 'Alamat halaman, mis. "kabelota" → /riset/karya/kabelota.' } },
    { name: 'summary', type: 'textarea', label: 'Ringkasan', required: true, maxLength: 200, admin: { description: '1–2 kalimat. Tampil di kartu.' } },
    { name: 'description', type: 'textarea', label: 'Deskripsi', admin: { description: 'Pisahkan paragraf dengan satu baris kosong.' } },
    { name: 'status', type: 'select', label: 'Status', required: true, defaultValue: 'dikembangkan', options: WORK_STATUSES.map((s) => ({ ...s })) },
    { name: 'statusNote', type: 'text', label: 'Keterangan status', admin: { description: 'Mis. "Uji coba gratis sampai 9 Januari 2027".' } },
    { name: 'releasedAt', type: 'date', label: 'Tanggal rilis', admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' } } },
    { name: 'partner', type: 'text', label: 'Mitra / pengelola', admin: { description: 'Mis. "HMTS-FT UNTAD (Powered by RINOYA)".' } },
    { name: 'url', type: 'text', label: 'Tautan produk', validate: httpsUrlError, admin: { description: 'Opsional, diawali https://' } },
    {
      name: 'achievements',
      type: 'array',
      label: 'Prestasi',
      labels: { singular: 'Prestasi', plural: 'Prestasi' },
      fields: [{ name: 'text', type: 'text', label: 'Prestasi', required: true }],
    },
    { name: 'cover', type: 'upload', relationTo: 'media', label: 'Gambar sampul', required: true, admin: { description: 'Tangkapan layar produk.' } },
    {
      name: 'gallery',
      type: 'array',
      label: 'Galeri',
      labels: { singular: 'Foto', plural: 'Foto' },
      admin: { description: 'Foto kegiatan dan tampilan tambahan. Pastikan orang di foto tidak keberatan.' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Foto', required: true },
        { name: 'caption', type: 'text', label: 'Keterangan' },
      ],
    },
    { name: 'featured', type: 'checkbox', label: 'Tampil di beranda', defaultValue: false },
    { name: 'order', type: 'number', label: 'Urutan', defaultValue: 0 },
  ],
}
```

- [ ] **Step 2: Tolak slug `karya` di Researches** — di field `slug` `src/collections/Researches.ts:21` tambahkan
  `validate: researchSlugError` dan `import { researchSlugError } from '../lib/works'`.

- [ ] **Step 3: Daftarkan** — `src/payload.config.ts`: `import { Works } from './collections/Works'` dan `Works,`
  setelah `Censuses,`.

- [ ] **Step 4: Regenerasi tipe**

Run: `npx payload generate:types </dev/null && grep -n "export interface Work " src/payload-types.ts`
Expected: satu baris `export interface Work {`.

- [ ] **Step 5: Typecheck** — Run: `npx tsc --noEmit` → Expected: 0 galat.

### Task 3: Data loader

**Files:** Modify `src/lib/data.ts` (setelah `getCensuses`, dan `getNavData`)

- [ ] **Step 1: Tambah loader**

```ts
export const getWorks = cache(async (opts: { featured?: boolean } = {}) => {
  const payload = await getCms()
  const where = opts.featured
    ? { and: [{ _status: { equals: 'published' } }, { featured: { equals: true } }] }
    : { _status: { equals: 'published' } }
  const { docs } = await payload.find({ collection: 'works', where, sort: 'order', limit: 100, depth: 1 })
  return sortWorks(docs)
})

export async function getWork(slug: string) {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'works', where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] }, limit: 1, depth: 1 })
  return docs[0] ?? null
}
```

Tambah `import { sortWorks } from '@/lib/works'` di atas.

- [ ] **Step 2: `hasCensus` di `getNavData`** — tambahkan ke objek kembalian:
  `hasCensus: (await getCensuses()).length > 0,`

- [ ] **Step 3: Typecheck** — `npx tsc --noEmit` → 0 galat.

### Task 4: Kartu karya

**Files:** Create `src/components/cards/WorkCard.tsx`

- [ ] **Step 1: Komponen**

```tsx
import Link from '@/components/ui/AppLink'

import type { getWorks } from '@/lib/data'
import { mediaOf } from '@/lib/data'
import { statusLabel } from '@/lib/works'
import { Img } from '../ui/Img'

type Item = Awaited<ReturnType<typeof getWorks>>[number]

/** Kartu karya: sampul 16:10, nama, status (kata), mitra. Seluruh kartu menuju halaman detail. */
export function WorkCard({ item }: { item: Item }) {
  return (
    <Link href={`/riset/karya/${item.slug}`} className="group flex h-full flex-col border border-line bg-surface hover:border-brand">
      <Img media={mediaOf(item.cover)} label={item.name} className="aspect-[16/10] w-full border-b border-line" />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-link">
          {statusLabel(item.status)}
          {item.statusNote && <span className="font-normal text-ink-muted"> · {item.statusNote}</span>}
        </p>
        <h3 className="mt-2 font-display text-lg font-semibold leading-snug group-hover:text-link">{item.name}</h3>
        <p className="mt-2 text-sm text-ink-muted">{item.summary}</p>
        {item.partner && <p className="mt-auto pt-4 text-xs text-ink-muted">Bersama {item.partner}</p>}
      </div>
    </Link>
  )
}
```

### Task 5: Halaman daftar `/riset/karya`

**Files:** Create `src/app/(site)/riset/karya/page.tsx`

- [ ] **Step 1: Halaman**

```tsx
import type { Metadata } from 'next'
import Link from '@/components/ui/AppLink'

import { WorkCard } from '@/components/cards/WorkCard'
import { Container } from '@/components/ui/Container'
import { Empty } from '@/components/ui/Empty'
import { PageHeader } from '@/components/ui/PageHeader'
import { getWorks } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Karya',
  description: 'Produk digital yang dikembangkan Departemen Riset, Inovasi, dan Karya HMTI UNTAD bersama mitra.',
}

export default async function WorksPage() {
  const works = await getWorks()
  return (
    <>
      <PageHeader eyebrow="Riset, Inovasi, dan Karya" title="Karya">
        Produk digital yang dikembangkan Departemen RINOYA bersama mitra.{' '}
        <Link href="/riset" className="text-link hover:underline">Arsip riset →</Link>
      </PageHeader>
      <Container className="py-12">
        {works.length === 0 ? (
          <Empty>Belum ada karya yang diterbitkan.</Empty>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((w) => (
              <li key={w.id}>
                <WorkCard item={w} />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  )
}
```

### Task 6: Halaman detail `/riset/karya/[slug]`

**Files:** Create `src/app/(site)/riset/karya/[slug]/page.tsx`

- [ ] **Step 1: Halaman**

```tsx
import type { Metadata } from 'next'
import Link from '@/components/ui/AppLink'
import { notFound } from 'next/navigation'

import { WorkCard } from '@/components/cards/WorkCard'
import { Container } from '@/components/ui/Container'
import { Img } from '@/components/ui/Img'
import { PageHeader } from '@/components/ui/PageHeader'
import { getWork, getWorks, mediaOf } from '@/lib/data'
import { formatDate } from '@/lib/format'
import { otherWorks, statusLabel } from '@/lib/works'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = await getWork((await params).slug)
  if (!work) return {}
  const cover = mediaOf(work.cover)
  return { title: work.name, description: work.summary, openGraph: cover?.url ? { images: [cover.url] } : undefined }
}

export default async function WorkPage({ params }: Props) {
  const work = await getWork((await params).slug)
  if (!work) notFound()

  const others = otherWorks(await getWorks(), work.id)
  const paragraphs = (work.description ?? '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
  const gallery = (work.gallery ?? []).filter((g) => mediaOf(g.image))
  const released = formatDate(work.releasedAt)
  const status = [statusLabel(work.status), work.statusNote, released && `Rilis ${released}`].filter(Boolean).join(' · ')

  return (
    <>
      <PageHeader eyebrow="Karya RINOYA" title={work.name}>
        <p>{work.summary}</p>
        <p className="mt-3 text-base">
          <span className="font-semibold text-ink">{status}</span>
          <br />
          Dikembangkan oleh Departemen RINOYA{work.partner ? ` bersama ${work.partner}` : ''}.
        </p>
        {work.url && (
          <a href={work.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center bg-brand px-5 text-sm font-medium text-on-brand hover:bg-brand-strong">
            Buka situs ↗
          </a>
        )}
      </PageHeader>

      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Img media={mediaOf(work.cover)} label={work.name} className="aspect-[16/10] w-full border border-line" />
          <div className="max-w-[38rem] space-y-4">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {work.achievements && work.achievements.length > 0 && (
              <section aria-labelledby="prestasi-karya" className="border-t border-line pt-6">
                <h2 id="prestasi-karya" className="font-display text-xl font-bold">Prestasi</h2>
                <ul className="mt-3 list-disc space-y-1.5 pl-5">
                  {work.achievements.map((a, i) => (
                    <li key={a.id ?? i}>{a.text}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </Container>

      {gallery.length > 0 && (
        <section aria-labelledby="galeri-karya" className="border-t border-line bg-surface-alt py-12">
          <Container>
            <h2 id="galeri-karya" className="mb-6 font-display text-2xl font-bold">Dokumentasi</h2>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {gallery.map((g, i) => {
                const media = mediaOf(g.image)
                return (
                  <li key={g.id ?? i}>
                    <figure>
                      <a href={media?.url ?? undefined} target="_blank" rel="noopener" aria-label={`Buka foto ukuran penuh${g.caption ? `: ${g.caption}` : ''}`}>
                        <Img media={media} label={g.caption ?? work.name} className="aspect-[4/3] w-full" />
                      </a>
                      {g.caption && <figcaption className="mt-1.5 text-xs text-ink-muted">{g.caption}</figcaption>}
                    </figure>
                  </li>
                )
              })}
            </ul>
          </Container>
        </section>
      )}

      {others.length > 0 && (
        <section aria-labelledby="karya-lain" className="border-t border-line py-12">
          <Container>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <h2 id="karya-lain" className="font-display text-2xl font-bold">Karya lain</h2>
              <Link href="/riset/karya" className="text-sm text-link hover:underline">Semua karya →</Link>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((w) => (
                <li key={w.id}>
                  <WorkCard item={w} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  )
}
```

Catatan: `PageHeader` membungkus `children` dalam `<div>`, jadi `<p>` di dalamnya sah. `formatDate` diekspor dari
`src/lib/format.ts`.

### Task 7: Beranda

**Files:** Create `src/components/sections/WorksPreview.tsx`; Modify `src/app/(site)/page.tsx:28`

- [ ] **Step 1: Komponen**

```tsx
import { getWorks } from '@/lib/data'
import { WorkCard } from '../cards/WorkCard'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

/** Tiga karya pilihan (centang "Tampil di beranda"). Tidak tampil bila belum ada. */
export async function WorksPreview() {
  const works = (await getWorks({ featured: true })).slice(0, 3)
  if (works.length === 0) return null
  return (
    <Section title="Karya" action={{ href: '/riset/karya', label: 'Lihat semua' }}>
      <Reveal as="ul" stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {works.map((w) => (
          <li key={w.id}>
            <WorkCard item={w} />
          </li>
        ))}
      </Reveal>
    </Section>
  )
}
```

- [ ] **Step 2: Pasang** — di `src/app/(site)/page.tsx` import `WorksPreview` dan letakkan `<WorksPreview />` tepat
  setelah `<ProgramsPreview />`.

### Task 8: Menu Riset dan tautan di `/riset`

**Files:** Modify `src/lib/nav.ts:46`, `src/components/layout/Navbar.tsx`, `src/app/(site)/layout.tsx:90`, `src/app/(site)/riset/page.tsx:71-81`

- [ ] **Step 1: `nav.ts`** — ganti `{ label: 'Riset', href: '/riset' },` dengan:

```ts
  {
    label: 'Riset',
    href: '/riset',
    items: [
      { href: '/riset', label: 'Arsip riset' },
      { href: '/riset/karya', label: 'Karya' },
    ],
  },
```

- [ ] **Step 2: Navbar** — tambah prop `hasCensus: boolean` ke `Props`, teruskan ke `buildGroups`, dan di dalamnya
  sebelum `if (g.label !== 'Kepengurusan') return g`:

```ts
    if (g.label === 'Riset' && hasCensus) return { ...g, items: [...items, { href: '/riset#minat-mahasiswa', label: 'Minat mahasiswa' }] }
```

  Di `layout.tsx` tambah `hasCensus={nav.hasCensus}`.

- [ ] **Step 3: `/riset`** — di `PageHeader` setelah tautan sensus, tambahkan (selalu tampil):

```tsx
        {' '}
        <Link href="/riset/karya" className="text-link hover:underline">
          Lihat karya RINOYA →
        </Link>
```

  (`Link` dari `@/components/ui/AppLink`; impor bila belum ada.)

- [ ] **Step 4: Typecheck + tes** — `npx tsc --noEmit` → 0; `npx tsx --test src/lib/*.test.ts` → semua lulus.

### Task 9: Isi awal dan pengujian di salinan

- [ ] **Step 1: Ekstrak gambar** — `mkdir -p $S/pd-img && pdfimages -png -f 13 -l 19 "/Users/semestaaa/Downloads/Product Development.pdf" $S/pd-img/p`
  lalu lihat tiap file, pilih sesuai spec (sampul per produk; galeri: rapat awal → Website HMTI, rapat mitra → HMTS &
  Kabelota, Makassar + rancangan → ROA, kandang + 6 foto sosialisasi → Kandang Ayam). Jangan ambil poster Inbis
  (halaman 18) dan surat HKI (halaman 16). Konversi ke webp/jpg bila perlu.
- [ ] **Step 2: Salinan uji** — `cp -Rc . $S/arsip`, pakai cadangan DB di salinan, jalankan push skema
  (`npx payload run` script kosong) sampai dua kali bersih berturut-turut.
- [ ] **Step 3: Script isi** `scripts/tmp-isi-karya.ts` di salinan: buat media dengan
  `payload.create({ collection: 'media', data: { alt }, filePath })`, lalu 6 dokumen `works` sesuai tabel spec,
  `_status: 'published'`, `overrideAccess: true, context: { skipAudit: true }`. Urutan 1–6 sesuai LPJ;
  `featured` untuk Kabelota, Kandang Ayam Pintar, SiBersih. Deskripsi diringkas dari bagian "Rincian Pelaksanaan" LPJ
  tanpa nama orang. Jalankan `npx payload run scripts/tmp-isi-karya.ts </dev/null`, lalu hapus script.
- [ ] **Step 4: Build + jalankan** — `npx next build` lalu `PORT=3300 npm start` di salinan.
- [ ] **Step 5: Cek** —
  - `/riset/karya`, keenam detail, `/`, `/riset` → 200; slug acak → 404; draft tidak tampil.
  - Dropdown Riset berisi Arsip riset, Karya, Minat mahasiswa.
  - Screenshot HP 375 px dan desktop, terang dan gelap: tak meluber, foto bersudut kotak.
  - Cek kebocoran: `curl` semua halaman karya, grep nama-nama Lampiran I, pola NIM `F ?551`, dan `@` selain
    `hmti.untad@gmail.com` → kosong.
  - Riset ber-slug `karya` ditolak dengan pesan "Slug ini dipakai halaman Karya."
- [ ] **Step 6: Terapkan ke situs asli** — cadangkan `hmti.db`, hentikan server port 3000 (task yang dimulai sesi
  ini), push skema ke DB asli, jalankan script isi pada DB asli dengan media yang sama, `rsync` build dari salinan,
  `rm -rf .next/cache/fetch-cache`, jalankan ulang `SHARE_PREVIEW=1 npm start`, cek ulang halaman utama, hapus salinan.

### Task 10: Commit (hanya setelah "Ya, commit")

```bash
git add src/lib/works.ts src/lib/works.test.ts src/collections/Works.ts src/collections/Researches.ts src/payload.config.ts src/payload-types.ts src/lib/data.ts src/components/cards/WorkCard.tsx "src/app/(site)/riset/karya" src/components/sections/WorksPreview.tsx "src/app/(site)/page.tsx" src/lib/nav.ts src/components/layout/Navbar.tsx "src/app/(site)/layout.tsx" "src/app/(site)/riset/page.tsx" docs/superpowers/specs/2026-12-23-karya-rinoya-design.md docs/superpowers/plans/2026-12-23-karya-rinoya.md
git commit -m "feat: halaman karya RINOYA"
```

Tidak di-push. File gambar tersimpan di folder `media` data (`dataPath('media')`), bukan git: saat pindah ke Hostinger, folder `media` ikut diunggah bersama `hmti.db`.
