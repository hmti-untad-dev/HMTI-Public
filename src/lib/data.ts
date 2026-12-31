import config from '@payload-config'
import { getPayload, type Payload, type Where } from 'payload'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import { CMS_TAG, CMS_TTL } from '@/lib/cms-cache'
import { sortWorks } from '@/lib/works'
import type { ReportData } from '@/lib/finance-report'
import { editionHrefs } from '@/lib/edition-href'
import { type Focus, hasFocus } from '@/lib/focus'
import { programNames } from '@/lib/format'
import type { ActiveLoan, PublicItem } from '@/lib/inventory'
import type { Department, Media, Membership, Period, Person } from '@/payload-types'

/** Satu-satunya pintu halaman publik ke Payload (Local API, tanpa HTTP hop). */
export const getClient = cache(() => getPayload({ config }))

type CmsReader = Pick<Payload, 'find' | 'findGlobal' | 'count'>

/**
 * Payload baca-saja untuk halaman publik: tiap query disimpan di cache data Next (kunci = argumennya, tag CMS_TAG),
 * jadi pengunjung tidak lagi memukul database tiap kali membuka halaman. Cache dibuang otomatis oleh hook
 * refreshSiteCache saat admin menyimpan atau menghapus apa pun. Server action dan admin tetap memakai getClient.
 */
export const getCms = cache(async (): Promise<CmsReader> => {
  const payload = await getClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const wrap = <F extends (args: any) => Promise<unknown>>(name: string, fn: F): F =>
    ((args: Parameters<F>[0]) =>
      unstable_cache(() => fn(args), ['cms', name, JSON.stringify(args)], { tags: [CMS_TAG], revalidate: CMS_TTL })()) as F
  return {
    find: wrap('find', payload.find.bind(payload)),
    findGlobal: wrap('findGlobal', payload.findGlobal.bind(payload)),
    count: wrap('count', payload.count.bind(payload)),
  } as CmsReader
})

export function mediaOf(value: number | Media | null | undefined): Media | null {
  return value && typeof value === 'object' ? value : null
}

export const getSiteSettings = cache(async () => {
  const payload = await getCms()
  return payload.findGlobal({ slug: 'site-settings', depth: 1 })
})

/**
 * Data ringan untuk menu navigasi: departemen dan tahun periode arsip. Menu hanya memuat departemen yang punya
 * pengurus di periode aktif, supaya divisi lama (mis. Kerohanian 2016) tidak muncul.
 */
export const getNavData = cache(async () => {
  const payload = await getCms()
  const [{ docs: departments }, { docs: periods }] = await Promise.all([
    payload.find({ collection: 'departments', sort: 'order', limit: 100, depth: 0 }),
    payload.find({ collection: 'periods', sort: '-year', limit: 50, depth: 0 }),
  ])
  const active = periods.find((p) => p.status === 'active')
  const used = active
    ? new Set(
        (await payload.find({ collection: 'memberships', where: { period: { equals: active.id } }, limit: 500, depth: 0, pagination: false })).docs.map((m) =>
          typeof m.department === 'object' && m.department ? m.department.id : m.department,
        ),
      )
    : null
  return {
    departments: departments.filter((d) => !used || used.has(d.id)).map((d) => ({ name: d.name, slug: d.slug })),
    archivedYears: periods.filter((p) => p.status === 'archived').map((p) => p.year),
    hasReports: (await getFinanceReports()).length > 0,
    hasCensus: (await getCensuses()).length > 0,
  }
})

export type PublicReport = { id: number; year: number; quarter: number; publishedAt: string | null; checkedAt: string | null; data: ReportData }

/** Laporan keuangan yang sudah diterbitkan, terbaru dulu. Nama pemeriksa sengaja tidak ikut. */
export const getFinanceReports = cache(async (): Promise<PublicReport[]> => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'finance-reports', where: { status: { equals: 'terbit' } }, pagination: false, depth: 0 })
  return docs
    .map((r) => ({ id: r.id, year: r.year, quarter: Number(r.quarter), publishedAt: r.publishedAt ?? null, checkedAt: r.checkedAt ?? null, data: r.data as unknown as ReportData }))
    .sort((a, b) => b.year - a.year || b.quarter - a.quarter)
})

export const getPeriods = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'periods', sort: '-year', limit: 50, depth: 1 })
  return docs.filter((p) => p.status !== 'draft')
})

export const getActivePeriod = cache(async () => {
  const periods = await getPeriods()
  return periods.find((p) => p.status === 'active') ?? periods[0] ?? null
})

/** Periode dari query ?periode=2026; jatuh ke periode aktif bila kosong / tidak ditemukan. */
export async function resolvePeriod(year?: string | string[]) {
  const periods = await getPeriods()
  const wanted = Array.isArray(year) ? year[0] : year
  const picked = wanted ? periods.find((p) => String(p.year) === wanted) : undefined
  const period = picked ?? periods.find((p) => p.status === 'active') ?? periods[0] ?? null
  return { period, periods }
}

export type CabinetMember = {
  id: number
  person: Person
  position: Membership['position']
  department: Department | null
  /** Nama proker yang ditangani orang ini sebagai PIC di periode ini. */
  picOf: string[]
  photo: Media | null
  /** Fokus foto orang ini (untuk foto berisi beberapa orang), atau null. */
  focus: Focus | null
  /** Foto berupa poster yang sudah memuat nama dan jabatan. */
  poster: boolean
}

/** Fokus yang berlaku: fokus keanggotaan bila foto khusus periode dipakai, selain itu fokus dari data Anggota. */
function focusOf(m: Pick<Membership, 'photoOverride' | 'photoFocus'>, person: Person): Focus | null {
  const f = mediaOf(m.photoOverride) ? m.photoFocus : person.photoFocus
  return hasFocus(f) ? f : null
}

/** Kepengurusan satu periode: BPH (tanpa departemen) + anggota per departemen. */
/** Nama departemen pada tahun periode tertentu: nama lama bila tahunnya <= formerNameUntil. */
export function departmentNameAt(d: Pick<Department, 'name' | 'formerName' | 'formerNameUntil'>, year?: number | null) {
  return d.formerName && d.formerNameUntil && year && year <= d.formerNameUntil ? d.formerName : d.name
}

export async function getCabinet(period: Period | null) {
  const empty = { bph: [] as CabinetMember[], pembina: [] as CabinetMember[], pengawas: [] as CabinetMember[], coordinators: [] as CabinetMember[], byDepartment: new Map<number, CabinetMember[]>(), departments: [] as Department[], total: 0 }
  if (!period) return empty

  const payload = await getCms()
  const [{ docs: memberships }, { docs: departments }] = await Promise.all([
    payload.find({ collection: 'memberships', where: { period: { equals: period.id } }, sort: 'order', limit: 500, depth: 2 }),
    payload.find({ collection: 'departments', sort: 'order', limit: 100, depth: 1 }),
  ])

  // Nama departemen mengikuti tahun periode (mis. 2025: Kewirausahaan, bukan Ekonomi Kreatif).
  const named = departments.map((d) => ({ ...d, name: departmentNameAt(d, period.year) }))
  const members: CabinetMember[] = []
  for (const m of memberships) {
    if (typeof m.person !== 'object') continue
    const raw = typeof m.department === 'object' ? m.department : null
    const department = raw ? (named.find((d) => d.id === raw.id) ?? raw) : null
    members.push({
      id: m.id,
      person: m.person,
      position: m.position,
      department,
      picOf: programNames(m.picOf),
      photo: mediaOf(m.photoOverride) ?? mediaOf(m.person.photo),
      focus: focusOf(m, m.person),
      poster: Boolean(m.photoIsPoster && mediaOf(m.photoOverride)),
    })
  }

  const byDepartment = new Map<number, CabinetMember[]>()
  const bph: CabinetMember[] = []
  const pembina: CabinetMember[] = []
  const pengawas: CabinetMember[] = []
  const coordinators: CabinetMember[] = [] // semua koordinator departemen, dengan atau tanpa departemen terisi
  for (const member of members) {
    if (member.position === 'koordinator') coordinators.push(member)
    if (!member.department) {
      if (member.position === 'pembina') pembina.push(member)
      else if (member.position === 'pengawas') pengawas.push(member)
      else if (member.position !== 'koordinator') bph.push(member)
    } else byDepartment.set(member.department.id, [...(byDepartment.get(member.department.id) ?? []), member])
  }

  // Koordinator diurutkan mengikuti urutan departemen.
  const rank = (m: CabinetMember) => departments.findIndex((d) => d.id === m.department?.id)
  coordinators.sort((a, b) => rank(a) - rank(b))

  // Hanya departemen yang punya pengurus di periode ini (divisi lama 2016 tidak ikut di periode lain, dan sebaliknya).
  const departmentsInPeriod = named.filter((d) => byDepartment.has(d.id))
  return { bph, pembina, pengawas, coordinators, byDepartment, departments: departmentsInPeriod, total: members.length }
}

export const getPrograms = cache(async (opts: { featured?: boolean } = {}) => {
  const payload = await getCms()
  const { docs } = await payload.find({
    collection: 'programs',
    where: opts.featured ? { featured: { equals: true } } : undefined,
    sort: 'order',
    limit: 50,
    depth: 1,
  })
  return docs
})

export async function getProgram(slug: string) {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'programs', where: { slug: { equals: slug } }, limit: 1, depth: 1 })
  return docs[0] ?? null
}

export async function getEditions(programId: number) {
  const payload = await getCms()
  const { docs } = await payload.find({
    collection: 'editions',
    where: { program: { equals: programId } },
    sort: '-startDate',
    limit: 100,
    depth: 1,
  })
  return docs
}

/** Alamat halaman tiap edisi kegiatan, dari id edisi (lihat editionHrefs). */
export const getEditionHrefs = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'editions', limit: 1000, depth: 1, pagination: false, select: { startDate: true, period: true, program: true } })
  return editionHrefs(docs)
})

/**
 * Isian contoh/belum lengkap dari CMS tidak ditampilkan di situs publik (tetap ada di admin untuk dilengkapi):
 * teks diawali "(contoh)" / "(menyusul)", nama "Nama menyusul", atau judul berisi kata "Contoh".
 */
const PENDING = /^\s*\((contoh|menyusul)\)/i
const isPendingQuote = (t: { quote?: string | null; authorName?: string | null }) =>
  PENDING.test(t.quote ?? '') || /^nama menyusul$/i.test((t.authorName ?? '').trim())
const isPendingTitle = (title?: string | null) => /\bcontoh\b/i.test(title ?? '')
/** Judul/keterangan bertanda "(contoh)" di mana pun, mis. "I-Fest hari pertama (contoh)". */
const SAMPLE_MARK = '(contoh)'

export const getAchievements = cache(async (opts: { featured?: boolean } = {}) => {
  const payload = await getCms()
  const { docs } = await payload.find({
    collection: 'achievements',
    where: opts.featured ? { featured: { equals: true } } : undefined,
    sort: '-year',
    limit: opts.featured ? 20 : 300,
    depth: 1,
  })
  return docs.filter((a) => !isPendingTitle(a.title))
})

export const getTestimonials = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'testimonials', where: { kind: { not_in: ['tokoh', 'dosen', 'ketua'] } }, sort: 'order', limit: 12, depth: 2 })
  return docs.filter((t) => !isPendingQuote(t))
})

/** Kutipan tokoh (pendiri, Ketua Umum pertama, Kaprodi) untuk bagian Jejak Kepemimpinan. */
export const getQuotes = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'testimonials', where: { kind: { equals: 'tokoh' } }, sort: 'order', limit: 10, depth: 1 })
  return docs.filter((t) => !isPendingQuote(t))
})

/** Pesan para Ketua Umum (Testimoni berjenis "ketua"); menempel ke kartu Ketua Umum yang namanya sama. */
export const getChairMessages = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'testimonials', where: { kind: { equals: 'ketua' } }, sort: 'order', limit: 100, depth: 1 })
  return docs.filter((t) => !isPendingQuote(t))
})

/** Pesan perwakilan dosen pendiri untuk bagian Sejarah di /tentang (Testimoni berjenis "dosen"). */
export const getFounderMessages = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'testimonials', where: { kind: { equals: 'dosen' } }, sort: 'order', limit: 8, depth: 1 })
  return docs.filter((t) => !isPendingQuote(t))
})

export type Chair = { id: number; name: string; year: number; cabinetName: string | null; photo: Media | null; focus: Focus | null; poster: boolean; current: boolean }

/** Semua Ketua Umum dari data keanggotaan (jabatan "ketua" di tiap periode), urut dari periode tertua. */
export const getChairs = cache(async (): Promise<Chair[]> => {
  const payload = await getCms()
  const [{ docs }, active] = await Promise.all([
    payload.find({ collection: 'memberships', where: { position: { equals: 'ketua' } }, limit: 100, depth: 2 }),
    getActivePeriod(),
  ])
  return docs
    .filter((m) => typeof m.person === 'object' && typeof m.period === 'object')
    .map((m) => {
      const person = m.person as Person
      const period = m.period as Period
      const photo = mediaOf(m.photoOverride) ?? mediaOf(person.photo)
      return {
        id: m.id,
        name: person.name,
        year: period.year,
        cabinetName: period.cabinetName ?? null,
        photo,
        focus: focusOf(m, person),
        poster: Boolean(m.photoIsPoster && mediaOf(m.photoOverride)),
        current: active?.id === period.id,
      }
    })
    .sort((a, b) => a.year - b.year)
})

export async function getArticles(opts: { limit?: number; page?: number } = {}) {
  const payload = await getCms()
  return payload.find({
    collection: 'articles',
    // Local API melewati access control: draft harus disaring manual.
    where: { _status: { equals: 'published' } },
    sort: '-publishedAt',
    limit: opts.limit ?? 12,
    page: opts.page ?? 1,
    depth: 1,
  })
}

export async function getArticle(slug: string) {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'articles', where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] }, limit: 1, depth: 1 })
  return docs[0] ?? null
}

export async function getAlbums(year?: number) {
  const payload = await getCms()
  return payload.find({
    collection: 'albums',
    where: year ? { year: { equals: year } } : undefined,
    sort: '-year',
    limit: 100,
    depth: 1,
  })
}

/** Foto pilihan "The Best of" untuk carousel polaroid, urut sesuai kolom Urutan di admin. */
export async function getBestPhotos(year?: number) {
  const payload = await getCms()
  const { docs } = await payload.find({
    collection: 'best-photos',
    where: year ? { year: { equals: year } } : undefined,
    sort: ['order', 'createdAt'],
    limit: 100,
    depth: 1,
  })
  return docs.filter((p) => !(p.caption ?? '').toLowerCase().includes(SAMPLE_MARK))
}

export async function getAlbum(slug: string) {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'albums', where: { slug: { equals: slug } }, limit: 1, depth: 2 })
  return docs[0] ?? null
}

/** Edisi kegiatan yang memakai album ini, untuk tautan dari halaman album ke cerita kegiatannya. */
export async function getAlbumEdition(albumId: number) {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'editions', where: { album: { equals: albumId } }, limit: 1, depth: 1 })
  return docs[0] ?? null
}

export const getFaqs = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'faqs', sort: 'order', limit: 100, depth: 0 })
  return docs
})

export const getServices = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'services', sort: 'order', limit: 50, depth: 0 })
  return docs
})

export async function getService(slug: string) {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'services', where: { slug: { equals: slug } }, limit: 1 })
  return docs[0] ?? null
}

/** Kutipan tamu yang ditautkan ke edisi kegiatan (halaman edisi dan halaman program). */
export async function getEditionQuotes(editionIds: number[]) {
  if (editionIds.length === 0) return []
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'testimonials', where: { edition: { in: editionIds } }, sort: 'order', limit: 24, depth: 0 })
  return docs.filter((t) => !isPendingQuote(t))
}

/** Mitra, sponsor, dan media partner sebuah edisi, urut sesuai isian. */
export async function getEditionPartners(editionId: number) {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'partners', where: { editions: { in: [editionId] } }, sort: 'order', limit: 200, depth: 1 })
  return docs
}

/**
 * Barang inventaris yang boleh tampil di situs. overrideAccess: false menerapkan aturan akses koleksi, jadi barang
 * internal dan field tempat penyimpanan tidak ikut terbaca, walau dipanggil dari server.
 */
export const getPublicInventory = cache(async (): Promise<PublicItem[]> => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'inventory', where: { visibility: { equals: 'publik' } }, sort: 'name', limit: 500, depth: 0, overrideAccess: false })
  return docs.map((d) => ({
    id: d.id,
    name: d.name,
    category: d.category ?? null,
    stock: d.stock,
    unit: d.unit ?? null,
    quantityText: d.quantityText ?? null,
    location: d.location ?? null,
    icon: d.icon ?? null,
    loanable: Boolean(d.loanable),
    procurement2025: Boolean(d.procurement2025),
  }))
})

/** Peminjaman dijadwalkan/berjalan yang belum lewat (tanpa data peminjam), untuk menghitung jumlah tersedia. */
export const getActiveLoans = cache(async (): Promise<ActiveLoan[]> => {
  const payload = await getCms()
  // Dibulatkan ke jam agar kunci cache-nya stabil (tidak berubah tiap milidetik).
  const since = new Date(Math.floor(Date.now() / 3_600_000) * 3_600_000 - 2 * 86_400_000).toISOString()
  const { docs } = await payload.find({
    collection: 'loans',
    where: { and: [{ status: { in: ['dijadwalkan', 'dipinjam'] } }, { to: { greater_than_equal: since } }] },
    limit: 2000,
    depth: 0,
  })
  return docs.map((l) => ({ item: typeof l.item === 'object' ? l.item.id : l.item, quantity: l.quantity, from: l.from, to: l.to }))
})

/**
 * Mitra HMTI UNTAD untuk dinding logo di beranda: semua mitra dari edisi kegiatan mana pun otomatis ikut,
 * asal sudah punya logo (mitra tanpa logo tetap tampil sebagai teks di halaman edisinya).
 */
/** Semua mitra (termasuk yang belum punya logo) untuk /galeri/mitra; edisi beserta logo dan programnya ikut dimuat (depth 2). */
export const getAllPartners = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'partners', sort: 'order', limit: 300, depth: 2 })
  return docs
})

/** Edisi kegiatan yang punya dokumentasi (album atau gambar sampul), terbaru dulu, untuk /galeri/dokumentasi. */
export const getDocumentedEditions = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({
    collection: 'editions',
    where: { or: [{ album: { exists: true } }, { cover: { exists: true } }] },
    sort: '-startDate',
    limit: 100,
    depth: 2,
  })
  return docs
})

export const getPartners = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'partners', where: { logo: { exists: true } }, sort: 'order', limit: 200, depth: 1 })
  return docs.filter((p) => mediaOf(p.logo)?.url)
})

/** Komunitas binaan untuk /tentang#komunitas. Yang belum punya penjelasan dianggap belum siap tampil. */
export const getCommunities = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'communities', sort: 'order', limit: 20, depth: 1 })
  return docs.filter((c) => (c.description ?? '').trim().length > 0)
})

export const getDocuments = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'documents', limit: 50, depth: 1 })
  return docs
})

/**
 * Semua riset terbit tanpa isi lengkapnya, terbaru dulu (yang belum bertanggal di akhir). Filter dan pencarian
 * dilakukan di halaman, bukan di query, supaya kata kunci pengunjung tidak menumpuk sebagai cache baru.
 */
export const getResearches = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({
    collection: 'researches',
    // Local API melewati access control: draft harus disaring manual. Tulisan bertanda "(contoh)" tidak diterbitkan.
    where: { and: [{ _status: { equals: 'published' } }, { title: { not_like: `%${SAMPLE_MARK}%` } }] },
    select: { title: true, slug: true, kind: true, category: true, authors: true, summary: true, cover: true, publishedAt: true, datePrecision: true },
    limit: 500,
    depth: 1,
  })
  return docs.sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
})

/** Postingan Digital Digest, terbaru dulu. */
export const getDigests = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'digests', sort: '-date', limit: 100, depth: 1 })
  return docs
})

/** Sensus peminatan yang sudah terbit, tahun terbaru dulu. Local API melewati access control, jadi draft disaring di sini. */
export const getCensuses = cache(async () => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'censuses', where: { _status: { equals: 'published' } }, sort: '-year', limit: 50, depth: 0 })
  return docs
})

export const getWorks = cache(async (opts: { featured?: boolean } = {}) => {
  const payload = await getCms()
  const where: Where = opts.featured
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

export async function getResearch(slug: string) {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'researches', where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }, { title: { not_like: `%${SAMPLE_MARK}%` } }] }, limit: 1, depth: 1 })
  return docs[0] ?? null
}

/** Satu foto kolase hero: alamat gambar ukuran kartu, keterangan singkat, dan tautan program asalnya. */
export type HeroPhoto = { id: number; src: string; alt: string; program: string; caption: string; href: string }

/**
 * Foto kegiatan asli untuk kolase hero: sampul dan galeri tiap program kerja, digilir antarprogram
 * agar tidak semuanya dari satu kegiatan. Foto bertanda contoh dilewati. Maksimal 9 (4 kiri, 5 kanan).
 */
export const getHeroPhotos = cache(async (): Promise<HeroPhoto[]> => {
  const payload = await getCms()
  const { docs } = await payload.find({ collection: 'programs', sort: 'order', limit: 50, depth: 1, pagination: false })
  const perProgram: HeroPhoto[][] = []
  const seen = new Set<number>()
  for (const p of docs) {
    const list: HeroPhoto[] = []
    const add = (m: Media | null, caption?: string | null) => {
      // Kartu kolase hanya ±230 px dan dither 112 px: cukup thumbnail persegi 400 px (jauh lebih ringan dari card 800 px).
      const src = m?.sizes?.thumbnail?.url || m?.sizes?.card?.url || m?.url
      if (!m || !src || seen.has(m.id)) return
      const text = (caption || m.alt || '').replace(/^.*?:\s*/, '')
      if (`${text} ${m.filename ?? ''}`.toLowerCase().includes('contoh')) return
      seen.add(m.id)
      list.push({ id: m.id, src, alt: m.alt || `${p.name}: ${text}`, program: p.name, caption: text, href: `/kegiatan/${p.slug}` })
    }
    for (const g of p.gallery ?? []) add(mediaOf(g.image), g.caption)
    add(mediaOf(p.cover), null)
    if (list.length) perProgram.push(list)
  }
  const out: HeroPhoto[] = []
  for (let i = 0; out.length < 9 && perProgram.some((l) => l[i]); i++) for (const l of perProgram) if (l[i] && out.length < 9) out.push(l[i])
  return out
})
