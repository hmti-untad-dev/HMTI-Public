# Sensus Peminatan — Rencana Kerja

> **Untuk agen pelaksana:** gunakan superpowers:executing-plans (atau subagent-driven-development) untuk mengerjakan rencana
> ini tugas demi tugas. Langkah memakai kotak centang (`- [ ]`).

**Tujuan:** collection admin "Sensus Peminatan" dan bagian "Minat mahasiswa" di bawah `/riset`, sesuai
`docs/superpowers/specs/2026-12-22-sensus-peminatan-design.md`.

**Arsitektur:** collection Payload `censuses` (draft/terbit, satu dokumen per tahun). Fungsi murni di `src/lib/census.ts`
(urut minat, angkatan terbanyak, validasi, pilih sensus per tahun) diuji dengan `node:test` lewat `tsx`. Komponen server
`CensusSection` menggambar grafik batang HTML/CSS dan tabel `<details>`, tanpa JavaScript klien.

**Teknologi:** Next.js 16, Payload 3.96 (SQLite), Tailwind 4, `tsx` + `node:test`.

**Aturan proyek yang berlaku di semua tugas:**
- Jangan push. Commit hanya setelah pengguna menulis "Ya, commit", tanpa atribusi Claude.
- Jangan cetak isi `.env`. Hentikan hanya proses yang kamu jalankan sendiri.
- Hanya angka agregat yang tampil, tanpa nama/NIM responden.

---

## Peta file

| File | Status | Tanggung jawab |
|---|---|---|
| `src/lib/census.ts` | baru | Tipe dan fungsi murni sensus |
| `src/lib/census.test.ts` | baru | Uji fungsi murni |
| `src/collections/Censuses.ts` | baru | Definisi collection |
| `src/payload.config.ts` | ubah | Daftarkan `Censuses` setelah `Digests` |
| `src/payload-types.ts` | dibuat ulang | Tipe `Census` |
| `src/lib/data.ts` | ubah | `getCensuses()` |
| `src/components/sections/CensusSection.tsx` | baru | Tampilan bagian "Minat mahasiswa" |
| `src/styles/globals.css` | ubah | Warna batang terang/gelap |
| `src/app/(site)/riset/page.tsx` | ubah | Muat sensus, chip tahun, tautan, bagian baru |
| `scripts/tmp-isi-sensus.ts` | sementara | Isi data 2026, dihapus setelah jalan |

---

### Tugas 1: Fungsi murni sensus

**File:** buat `src/lib/census.ts`, uji di `src/lib/census.test.ts`.

- [ ] **Langkah 1: tulis uji yang gagal** di `src/lib/census.test.ts`

```ts
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { countError, pickCensus, sortInterests, topCohort } from './census'

test('sortInterests: terbanyak dulu, seri diurut nama', () => {
  const out = sortInterests([
    { name: 'IoT', count: 3 },
    { name: 'Creative & UI/UX', count: 14 },
    { name: 'Game Development', count: 3 },
  ])
  assert.deepEqual(out.map((i) => i.name), ['Creative & UI/UX', 'Game Development', 'IoT'])
})

test('topCohort: angkatan dengan responden terbanyak, kosong = null', () => {
  assert.deepEqual(topCohort([{ year: 2023, count: 1 }, { year: 2024, count: 16 }, { year: 2025, count: 1 }]), { year: 2024, count: 16 })
  assert.equal(topCohort([]), null)
})

test('countError: menolak jumlah di atas responden', () => {
  assert.equal(countError(14, 18), true)
  assert.equal(countError(18, 18), true)
  assert.equal(countError(19, 18), 'Tidak boleh melebihi jumlah responden (18).')
  assert.equal(countError(-1, 18), 'Tidak boleh negatif.')
  assert.equal(countError(5, undefined), true)
})

test('pickCensus: tanpa tahun = terbaru, tahun tanpa sensus = null', () => {
  const list = [{ year: 2027 }, { year: 2026 }]
  assert.deepEqual(pickCensus(list), { year: 2027 })
  assert.deepEqual(pickCensus(list, '2026'), { year: 2026 })
  assert.equal(pickCensus(list, '2025'), null)
  assert.equal(pickCensus([], undefined), null)
})
```

- [ ] **Langkah 2: jalankan, pastikan gagal**

Jalankan: `npx tsx --test src/lib/census.test.ts`
Harapan: GAGAL, modul `./census` tidak ditemukan.

- [ ] **Langkah 3: tulis implementasi** di `src/lib/census.ts`

```ts
/** Hasil sensus peminatan: hanya angka agregat, tanpa data per orang. */
export type Interest = { name: string; count: number }
export type Cohort = { year: number; count: number }

/** Bidang minat dari pemilih terbanyak; jumlah sama diurut menurut nama. */
export const sortInterests = <T extends Interest>(list: readonly T[]): T[] =>
  [...list].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'id'))

/** Angkatan dengan responden terbanyak, untuk keterangan di bawah grafik. */
export const topCohort = <T extends Cohort>(list: readonly T[]): T | null =>
  list.reduce<T | null>((best, c) => (!best || c.count > best.count ? c : best), null)

/** Validasi Payload: jumlah per bidang/angkatan tidak negatif dan tidak melebihi jumlah responden. */
export function countError(count: unknown, respondents: unknown): true | string {
  if (typeof count !== 'number') return true
  if (count < 0) return 'Tidak boleh negatif.'
  if (typeof respondents === 'number' && count > respondents) return `Tidak boleh melebihi jumlah responden (${respondents}).`
  return true
}

/** `list` sudah urut tahun menurun. Tanpa tahun: sensus terbaru; tahun tanpa sensus: null. */
export const pickCensus = <T extends { year: number }>(list: readonly T[], year?: string): T | null =>
  (year ? list.find((c) => String(c.year) === year) : list[0]) ?? null
```

- [ ] **Langkah 4: jalankan, pastikan lulus**

Jalankan: `npx tsx --test src/lib/census.test.ts`
Harapan: `# pass 4`, `# fail 0`.

---

### Tugas 2: Collection `censuses`

**File:** buat `src/collections/Censuses.ts`; ubah `src/payload.config.ts` (import dan daftar `collections`).

- [ ] **Langkah 1: tulis collection** di `src/collections/Censuses.ts`

```ts
import type { CollectionConfig } from 'payload'
import { hasRole, publishedOrStaff } from '../access'
import { countError } from '../lib/census'

type Doc = { respondents?: number | null }
const notOverRespondents = (value: unknown, { data }: { data: Doc }) => countError(value, data?.respondents)

/** Sensus peminatan mahasiswa (RINOYA). Hanya angka total; tampil di bagian "Minat mahasiswa" halaman Riset. */
export const Censuses: CollectionConfig = {
  slug: 'censuses',
  typescript: { interface: 'Census' },
  labels: { singular: 'Sensus Peminatan', plural: 'Sensus Peminatan' },
  admin: {
    useAsTitle: 'year',
    defaultColumns: ['year', 'respondents', 'period', '_status'],
    group: 'Konten',
    description: 'Hasil sensus peminatan per tahun. Isi angka totalnya saja, jangan nama atau NIM responden.',
  },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: hasRole('humas', 'sekretaris'),
    update: hasRole('humas', 'sekretaris'),
    delete: hasRole('humas', 'sekretaris'),
  },
  fields: [
    { name: 'year', type: 'number', label: 'Tahun', required: true, unique: true, index: true, min: 2014, max: 2100 },
    { name: 'period', type: 'text', label: 'Waktu pengisian', admin: { description: 'Mis. "16 Februari – 4 Maret 2026".' } },
    { name: 'respondents', type: 'number', label: 'Jumlah responden', required: true, min: 1 },
    {
      name: 'cohorts',
      type: 'array',
      label: 'Asal angkatan',
      labels: { singular: 'Angkatan', plural: 'Angkatan' },
      fields: [
        { name: 'year', type: 'number', label: 'Angkatan', required: true, min: 2000, max: 2100 },
        { name: 'count', type: 'number', label: 'Jumlah', required: true, validate: notOverRespondents },
      ],
    },
    {
      name: 'interests',
      type: 'array',
      label: 'Bidang minat',
      labels: { singular: 'Bidang', plural: 'Bidang' },
      required: true,
      minRows: 1,
      admin: { description: 'Satu responden boleh memilih lebih dari satu bidang.' },
      fields: [
        { name: 'name', type: 'text', label: 'Bidang', required: true },
        { name: 'count', type: 'number', label: 'Jumlah pemilih', required: true, validate: notOverRespondents },
      ],
    },
    {
      name: 'obstacles',
      type: 'array',
      label: 'Kendala belajar',
      labels: { singular: 'Kendala', plural: 'Kendala' },
      admin: { description: 'Urutkan dari yang paling banyak disebut.' },
      fields: [{ name: 'text', type: 'text', label: 'Kendala', required: true }],
    },
    { name: 'note', type: 'textarea', label: 'Catatan', admin: { description: 'Tampil di bawah grafik.' } },
  ],
}
```

- [ ] **Langkah 2: daftarkan di `src/payload.config.ts`**

Tambah import di sebelah `import { Digests } from './collections/Digests'`:

```ts
import { Censuses } from './collections/Censuses'
```

Di array `collections`, tepat setelah baris `Digests,`:

```ts
    Censuses,
```

Tidak perlu hook tambahan: array `collections` di file ini sudah dipetakan dengan `.map(withRevalidate)`, jadi perubahan
sensus di admin otomatis menyegarkan cache `/riset`.

- [ ] **Langkah 3: buat ulang tipe dan cek TypeScript**

Jalankan: `npx payload generate:types` lalu `npx tsc --noEmit`
Harapan: `src/payload-types.ts` berisi `export interface Census`; tsc 0 galat.

---

### Tugas 3: Loader `getCensuses`

**File:** ubah `src/lib/data.ts`, tepat setelah `getDigests`.

- [ ] **Langkah 1: tambah loader**

```ts
/** Sensus peminatan yang sudah terbit, tahun terbaru dulu. Local API melewati access control, jadi draft disaring di sini. */
export const getCensuses = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'censuses', where: { _status: { equals: 'published' } }, sort: '-year', limit: 50, depth: 0 })
  return docs
})
```

- [ ] **Langkah 2: cek TypeScript**

Jalankan: `npx tsc --noEmit`
Harapan: 0 galat.

---

### Tugas 4: Komponen `CensusSection` dan warnanya

**File:** buat `src/components/sections/CensusSection.tsx`; ubah `src/styles/globals.css` (tambahkan setelah blok `.mstats`).

- [ ] **Langkah 1: tambah warna** di `src/styles/globals.css`

```css
/* ---------- Minat mahasiswa (components/sections/CensusSection.tsx) ---------- */
/* Satu seri, warna sama dengan "Anggota aktif" di .mstats yang sudah lolos validator terang/gelap. */
.census { --census-bar: #5253ad; }
:root[data-theme='dark'] .census { --census-bar: #6c8ae6; }
.census-bar { background: var(--census-bar); }
```

- [ ] **Langkah 2: validasi warna** dengan skill `dataviz` (wajib sebelum lanjut)

Jalankan validator dari base directory skill dataviz, sekali tiap mode, dengan permukaan halaman `/riset`
(cek nilai `--surface` di `src/styles/tokens.css` untuk terang dan gelap):

```bash
node <dataviz>/scripts/validate_palette.js "#5253ad" --mode light
```

```bash
node <dataviz>/scripts/validate_palette.js "#6c8ae6" --mode dark
```

Harapan: kontras PASS. Bila FAIL, geser ke langkah ramp terdekat yang lolos dan perbarui CSS di Langkah 1.

- [ ] **Langkah 3: tulis komponen** `src/components/sections/CensusSection.tsx`

```tsx
import { Container } from '@/components/ui/Container'
import { sortInterests, topCohort } from '@/lib/census'
import type { Census } from '@/payload-types'

/** Bagian "Minat mahasiswa" di halaman Riset: grafik batang minat, kendala belajar, dan keterangan responden. */
export function CensusSection({ census }: { census: Census }) {
  const interests = sortInterests(census.interests ?? [])
  const obstacles = census.obstacles ?? []
  const top = topCohort(census.cohorts ?? [])
  const n = census.respondents
  const caption = [
    `${n} responden${top && top.count < n ? `, ${top.count} di antaranya angkatan ${top.year}` : ''}`,
    census.period && `pengisian ${census.period}`,
  ].filter(Boolean).join(' · ')

  return (
    <section id="minat-mahasiswa" aria-labelledby="minat-mahasiswa-judul" className="census scroll-mt-28 border-t border-line">
      <Container className="py-12">
        <h2 id="minat-mahasiswa-judul" className="font-display text-2xl font-bold">Minat mahasiswa</h2>
        <p className="mt-1 max-w-prose text-ink-muted">
          Hasil sensus peminatan RINOYA {census.year}, dipakai sebagai dasar pemilihan topik riset dan pembinaan.
        </p>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <figure>
            <figcaption className="font-display text-lg font-semibold">Bidang minat</figcaption>
            <ol className="mt-4 space-y-3">
              {interests.map((i) => (
                <li key={i.id ?? i.name} className="grid grid-cols-[minmax(0,10rem)_1fr] items-center gap-3 sm:grid-cols-[minmax(0,13rem)_1fr]">
                  <span className="text-sm">{i.name}</span>
                  <span className="flex items-center gap-2" aria-label={`${i.count} dari ${n} responden`}>
                    <span className="census-bar block h-3" style={{ width: `${(i.count / n) * 100}%` }} aria-hidden="true" />
                    <span className="text-sm tabular-nums">{i.count}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-ink-muted">{caption}</p>
            {census.note && <p className="mt-1 text-xs text-ink-muted">{census.note}</p>}

            <details className="mt-3 text-sm">
              <summary className="cursor-pointer text-ink-muted hover:text-ink">Lihat sebagai tabel</summary>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="text-ink-muted">
                    <tr>
                      <th className="py-1 pr-3 font-medium">Bidang</th>
                      <th className="py-1 font-medium">Pemilih (dari {n})</th>
                    </tr>
                  </thead>
                  <tbody>
                    {interests.map((i) => (
                      <tr key={i.id ?? i.name} className="border-t border-line">
                        <td className="py-1 pr-3">{i.name}</td>
                        <td className="py-1">{i.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </figure>

          {obstacles.length > 0 && (
            <div>
              <h3 className="font-display text-lg font-semibold">Kendala belajar</h3>
              <p className="mt-1 text-xs text-ink-muted">Urut dari yang paling banyak disebut responden.</p>
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">
                {obstacles.map((o) => (
                  <li key={o.id ?? o.text}>{o.text}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </Container>
    </section>
  )
}
```

- [ ] **Langkah 4: cek TypeScript**

Jalankan: `npx tsc --noEmit`
Harapan: 0 galat.

---

### Tugas 5: Pasang di halaman `/riset`

**File:** ubah `src/app/(site)/riset/page.tsx`.

- [ ] **Langkah 1: import**

Ganti `import { getDigests, getResearches } from '@/lib/data'` dengan:

```ts
import { CensusSection } from '@/components/sections/CensusSection'
import { pickCensus } from '@/lib/census'
import { getCensuses, getDigests, getResearches } from '@/lib/data'
```

- [ ] **Langkah 2: muat data dan chip tahun**

Ganti baris `Promise.all` dan baris `years` dengan:

```ts
  const [all, digests, censuses] = await Promise.all([getResearches(), getDigests(), getCensuses()])

  // Pilihan tahun mengikuti isi arsip, jadi tahun baru muncul sendiri begitu ada riset, postingan, atau sensusnya.
  const years = [
    ...new Set([...all.map((r) => yearOf(r.publishedAt)), ...digests.map((d) => yearOf(d.date)), ...censuses.map((c) => String(c.year))]),
  ].filter(Boolean).sort().reverse()
```

Tepat setelah baris `const posts = ...`, tambahkan:

```ts
  const census = pickCensus(censuses, year)
```

- [ ] **Langkah 3: tautan di bawah judul**

Ganti isi `PageHeader` dengan:

```tsx
      <PageHeader eyebrow="Riset, Inovasi, dan Karya" title="Arsip Riset">
        Riset Departemen RINOYA dan konten Digital Digest HMTI UNTAD.
        {census && (
          <>
            {' '}
            <a href="#minat-mahasiswa" className="text-link hover:underline">Lihat minat mahasiswa ↓</a>
          </>
        )}
      </PageHeader>
```

Kelas `text-link hover:underline` adalah gaya tautan teks yang dipakai di halaman lain.

- [ ] **Langkah 4: bagian baru paling bawah**

Tepat sebelum `</>` penutup di akhir `return`, setelah blok Digital Digest:

```tsx
      {census && <CensusSection census={census} />}
```

- [ ] **Langkah 5: cek TypeScript**

Jalankan: `npx tsc --noEmit`
Harapan: 0 galat.

---

### Tugas 6: Tabel database dan data 2026

Kerjakan di salinan dulu, lalu ulangi di database asli pada Tugas 8.

- [ ] **Langkah 1: cadangkan database**

```bash
sqlite3 hmti.db ".backup '/private/tmp/claude-501/s/708294431922/scratchpad/hmti-sebelum-sensus.db'"
```

- [ ] **Langkah 2: buat tabel lewat push skema**

Salin `/private/tmp/claude-501/s/708294431922/scratchpad/skema2.ts` ke `scripts/tmp-skema.ts`, ubah baris `console.log`
agar menghitung collection `censuses`:

```ts
console.log('sensus', (await p.count({ collection: 'censuses' })).totalDocs)
```

Jalankan `npx payload run scripts/tmp-skema.ts </dev/null` berulang sampai dua kali berturut-turut mencetak `sensus 0`
tanpa pertanyaan push. Lalu `rm scripts/tmp-skema.ts`.

Cek: `sqlite3 hmti.db ".tables" | tr -s ' ' '\n' | grep census` menampilkan `censuses`, `censuses_cohorts`,
`censuses_interests`, `censuses_obstacles`, dan versinya `_censuses_v*`. Tabel lain tidak boleh berubah jumlah barisnya.

- [ ] **Langkah 3: isi data 2026** dengan `scripts/tmp-isi-sensus.ts`

```ts
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config })
const ada = await payload.count({ collection: 'censuses', where: { year: { equals: 2026 } }, overrideAccess: true })
if (ada.totalDocs === 0) {
  await payload.create({
    collection: 'censuses',
    overrideAccess: true,
    context: { skipAudit: true },
    data: {
      _status: 'published',
      year: 2026,
      period: '16 Februari – 4 Maret 2026',
      respondents: 18,
      cohorts: [{ year: 2024, count: 16 }, { year: 2023, count: 1 }, { year: 2025, count: 1 }],
      interests: [
        { name: 'Creative & UI/UX', count: 14 },
        { name: 'Web & App Development', count: 10 },
        { name: 'Cybersecurity & Networking', count: 4 },
        { name: 'Intelligent Systems (AI/ML)', count: 4 },
        { name: 'Game Development', count: 3 },
        { name: 'Internet of Things (IoT)', count: 3 },
      ],
      obstacles: [
        { text: 'Kurangnya motivasi' },
        { text: 'Kebingungan menentukan langkah awal' },
        { text: 'Keterbatasan perangkat' },
        { text: 'Kurangnya ide dan referensi' },
      ],
      note: 'Responden boleh memilih lebih dari satu bidang.',
    },
  })
}
console.log('sensus 2026', ada.totalDocs ? 'sudah ada' : 'dibuat')
process.exit(0)
```

Jalankan `npx payload run scripts/tmp-isi-sensus.ts </dev/null`, lalu `rm scripts/tmp-isi-sensus.ts`.
Harapan: `sensus 2026 dibuat`; `pragma integrity_check` = `ok`.

---

### Tugas 7: Build dan uji di salinan (port 3300)

- [ ] **Langkah 1: salin dan build**

```bash
rm -rf /private/tmp/claude-501/s/708294431922/scratchpad/arsip && cp -Rc . /private/tmp/claude-501/s/708294431922/scratchpad/arsip
```

Di salinan: `npx next build` (jalankan di latar, cek tiap ~1 menit). Harapan: build sukses.

- [ ] **Langkah 2: jalankan di port 3300** (latar): `npx next start -p 3300` di folder salinan.

- [ ] **Langkah 3: uji isi dan filter**

```bash
curl -s localhost:3300/riset | grep -o 'Minat mahasiswa\|Creative &amp; UI/UX\|18 responden\|Kurangnya motivasi' | sort -u
```

Harapan: keempat teks muncul.

```bash
curl -s 'localhost:3300/riset?tahun=2025' | grep -c 'minat-mahasiswa'
```

Harapan: `0`. `?tahun=2026` harus menampilkan bagiannya, dan chip `2026` tetap ada.

- [ ] **Langkah 4: uji draft dan validasi** lewat `/admin` salinan: ubah sensus 2026 ke draft → bagian hilang dari
`/riset`; isi jumlah pemilih 19 → ditolak dengan pesan "Tidak boleh melebihi jumlah responden (18)."; kembalikan ke terbit.

- [ ] **Langkah 5: uji tampilan** dengan skill `impeccable` (critique/polish untuk bagian ini saja) di browser:
lebar 375 px tanpa luber, layar lebar dua kolom, mode terang dan gelap, tabel membuka dan angkanya sama, fokus keyboard
terlihat pada `summary` dan tautan. Perbaiki temuan di kode sumber, lalu ulangi Langkah 1–3.

- [ ] **Langkah 6: cek kebocoran**

```bash
curl -s localhost:3300/riset | grep -cE 'F551[0-9]{5}|@gmail'
```

Harapan: `0`.

- [ ] **Langkah 7: hentikan server 3300** yang kamu jalankan.

---

### Tugas 8: Pasang ke situs lokal asli

- [ ] **Langkah 1:** hentikan server port 3000 milikmu, ulangi Tugas 6 Langkah 2–3 di folder proyek asli.
- [ ] **Langkah 2:** `rsync -a --delete --exclude cache /private/tmp/claude-501/s/708294431922/scratchpad/arsip/.next/ .next/` lalu `rm -rf .next/cache/fetch-cache`.
- [ ] **Langkah 3:** jalankan lagi `SHARE_PREVIEW=1 npm start` (latar), ulangi uji Tugas 7 Langkah 3 dan 6 di port 3000,
lalu cek halaman utama lain tetap 200: `/`, `/riset`, `/kegiatan`, `/tentang`, `/admin`.
- [ ] **Langkah 4:** hapus salinan `/private/tmp/claude-501/s/708294431922/scratchpad/arsip` (berisi `.env` dan database).
- [ ] **Langkah 5:** `npx tsx --test src/lib/census.test.ts` dan `npx tsc --noEmit` sekali lagi.

---

### Tugas 9: Commit (menunggu "Ya, commit")

- [ ] Tampilkan `git status` dan ringkasan perubahan ke pengguna. Setelah pengguna menulis "Ya, commit":

```bash
git add src/lib/census.ts src/lib/census.test.ts src/collections/Censuses.ts src/payload.config.ts src/payload-types.ts src/lib/data.ts src/components/sections/CensusSection.tsx src/styles/globals.css "src/app/(site)/riset/page.tsx" docs/superpowers/specs/2026-12-22-sensus-peminatan-design.md docs/superpowers/plans/2026-12-23-sensus-peminatan.md
```

```bash
git commit -m "feat: sensus peminatan di halaman riset"
```

Tanpa baris atribusi Claude. Jangan push. Ingatkan pengguna: `hmti.db` yang diunggah ke Hostinger harus versi setelah
tugas ini, karena berisi tabel dan data sensus.
