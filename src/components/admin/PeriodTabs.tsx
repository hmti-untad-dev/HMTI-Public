import { redirect } from 'next/navigation'
import type { Payload } from 'payload'
import { periodYears } from '@/lib/period-years'

type Props = {
  payload: Payload
  searchParams?: Record<string, string | string[] | undefined>
  collectionConfig?: { slug: string }
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

/**
 * Tab periode di atas daftar Keanggotaan dan Anggota, supaya data tiap kabinet tidak bercampur.
 * Tanpa pilihan (?periode=...) daftar langsung dibuka pada periode aktif; tab "Semua" menampilkan semuanya.
 * Keanggotaan disaring lewat kolom period; Anggota disaring lewat id orang yang punya keanggotaan di periode itu.
 */
export async function PeriodTabs({ payload, searchParams = {}, collectionConfig }: Props) {
  const slug = collectionConfig?.slug ?? 'memberships'
  const base = `/admin/collections/${slug}`
  const { docs: periods } = await payload.find({ collection: 'periods', sort: '-year', limit: 50, depth: 0, overrideAccess: true })
  if (periods.length === 0) return null

  async function hrefFor(p: (typeof periods)[number]) {
    const q = new URLSearchParams({ periode: String(p.year) })
    if (slug === 'memberships') {
      q.set('where[period][equals]', String(p.id))
    } else {
      const { docs } = await payload.find({ collection: 'memberships', where: { period: { equals: p.id } }, limit: 1000, depth: 0, select: { person: true }, overrideAccess: true })
      const ids = [...new Set(docs.map((m) => (typeof m.person === 'object' ? m.person.id : m.person)))]
      q.set('where[id][in]', ids.length ? ids.join(',') : '0')
    }
    return `${base}?${q.toString()}`
  }

  const links = await Promise.all(periods.map(async (p) => ({ period: p, href: await hrefFor(p) })))
  const chosen = one(searchParams.periode)
  const hasFilter = Object.keys(searchParams).some((k) => k.startsWith('where'))

  // Buka periode aktif secara bawaan, kecuali pengguna sudah memilih tab atau memasang saringan sendiri.
  if (!chosen && !hasFilter) {
    const active = links.find((l) => l.period.status === 'active') ?? links[0]
    redirect(active.href)
  }
  // Tautan lama/bookmark berisi ?periode=TAHUN saja: pasang saringannya supaya isi tabel sesuai tab yang menyala.
  const picked = links.find((l) => String(l.period.year) === chosen)
  if (picked && !hasFilter) redirect(picked.href)

  return (
    <nav className="hm-tabs" aria-label="Pilih periode">
      <span className="hm-eyebrow">Periode</span>
      {links.map(({ period, href }) => {
        const on = chosen === String(period.year)
        return (
          <a key={period.id} href={href} className={`hm-tab${on ? ' is-on' : ''}`} aria-current={on ? 'page' : undefined}>
            {periodYears(period.year)}
            {period.cabinetName ? <span className="hm-tab__sub"> · {period.cabinetName.replace(/^Kabinet\s+/i, '')}</span> : null}
            {period.status === 'active' ? <span className="hm-tab__badge">aktif</span> : null}
          </a>
        )
      })}
      <a href={`${base}?periode=semua`} className={`hm-tab${chosen === 'semua' ? ' is-on' : ''}`} aria-current={chosen === 'semua' ? 'page' : undefined}>
        Semua
      </a>
    </nav>
  )
}
