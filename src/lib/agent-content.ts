import { getPrograms, getServices, getSiteSettings } from '@/lib/data'

/**
 * Bahan untuk agen AI dan mesin pencari: robots.txt, sitemap.xml, llms.txt, versi Markdown beranda, dan JSON-LD.
 * Semua isi diambil dari Site Settings, Layanan, dan Program di admin, jadi tidak perlu diedit di kode.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hmti-untad.com').replace(/\/$/, '')

/** Halaman utama situs dengan penjelasan singkat; dipakai sitemap dan llms.txt. */
export const MAIN_PAGES: { path: string; title: string; about: string }[] = [
  { path: '/', title: 'Beranda', about: 'ringkasan himpunan, kegiatan terbaru, layanan, dan FAQ' },
  { path: '/tentang', title: 'Tentang', about: 'sejarah, visi misi, lambang, dan jejak kepengurusan' },
  { path: '/tentang/keuangan', title: 'Laporan keuangan', about: 'laporan keuangan publik himpunan' },
  { path: '/kepengurusan', title: 'Kepengurusan', about: 'pengurus periode aktif per departemen' },
  { path: '/kegiatan', title: 'Kegiatan', about: 'program kerja dan arsip kegiatan per tahun' },
  { path: '/berita', title: 'Berita', about: 'kabar dan liputan kegiatan' },
  { path: '/riset', title: 'Riset', about: 'arsip riset dan karya mahasiswa' },
  { path: '/galeri', title: 'Galeri', about: 'album foto dokumentasi dan mitra' },
  { path: '/layanan', title: 'Layanan', about: 'layanan himpunan: penyuratan, peminjaman inventaris, kerja sama, jasa desain dan website' },
  { path: '/layanan/lacak', title: 'Lacak pengajuan', about: 'cek status pengajuan layanan dengan kode pelacakan' },
  { path: '/aspirasi', title: 'Aspirasi', about: 'saluran aspirasi mahasiswa' },
  { path: '/kontak', title: 'Kontak', about: 'email, telepon, alamat sekretariat, dan form kirim pesan' },
]

const abs = (path: string) => `${SITE_URL}${path === '/' ? '/' : path}`

/** Isi llms.txt dan versi Markdown beranda (Accept: text/markdown). */
export async function buildLlmsText(): Promise<string> {
  const [settings, services, programs] = await Promise.all([getSiteSettings(), getServices(), getPrograms()])
  const name = settings.orgFullName || settings.orgName || 'HMTI UNTAD'
  const lines: string[] = [`# ${name}`, '']
  if (settings.tagline) lines.push(`> ${settings.tagline}`, '')
  const c = settings.contact
  const contact = [c?.email && `email ${c.email}`, c?.phone && `telepon/WhatsApp ${c.phone}`, c?.address && `sekretariat: ${c.address.replace(/\s+/g, ' ')}`].filter(Boolean)
  if (contact.length) lines.push(`Kontak: ${contact.join('; ')}.`, '')

  lines.push('## Halaman utama', '', ...MAIN_PAGES.map((p) => `- [${p.title}](${abs(p.path)}): ${p.about}`), '')

  const activeServices = services.filter((s) => s.active !== false)
  if (activeServices.length) {
    lines.push('## Layanan', '', ...activeServices.map((s) => `- [${s.name}](${abs(`/layanan/${s.slug}`)})${s.summary ? `: ${s.summary.replace(/\s+/g, ' ')}` : ''}`), '')
  }
  if (programs.length) {
    lines.push('## Program kerja', '', ...programs.map((p) => `- [${p.name}${p.shortName ? ` (${p.shortName})` : ''}](${abs(`/kegiatan/${p.slug}`)})${p.summary ? `: ${p.summary.replace(/\s+/g, ' ')}` : ''}`), '')
  }
  const socials = (settings.socials ?? []).filter((s) => s.url)
  if (socials.length) lines.push('## Media sosial', '', ...socials.map((s) => `- [${s.platform}](${s.url})`), '')
  return lines.join('\n')
}

/** JSON-LD beranda: Organization (dengan alamat dan kontak dari Site Settings) dan WebSite. */
export async function buildHomeJsonLd() {
  const settings = await getSiteSettings()
  const c = settings.contact
  const sameAs = (settings.socials ?? []).map((s) => s.url).filter((u): u is string => Boolean(u))
  const org: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: settings.orgFullName || settings.orgName || 'HMTI UNTAD',
    alternateName: settings.orgName || undefined,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/brand/hmti-logo.webp`,
    description: settings.tagline || undefined,
    email: c?.email || undefined,
    telephone: c?.phone || undefined,
    address: c?.address ? { '@type': 'PostalAddress', streetAddress: c.address.replace(/\s+/g, ' '), addressLocality: 'Palu', addressRegion: 'Sulawesi Tengah', addressCountry: 'ID' } : undefined,
    contactPoint: c?.email || c?.phone ? { '@type': 'ContactPoint', contactType: 'customer support', email: c?.email || undefined, telephone: c?.phone || undefined, availableLanguage: ['id'] } : undefined,
    parentOrganization: { '@type': 'CollegeOrUniversity', name: 'Universitas Tadulako', url: 'https://untad.ac.id/' },
    sameAs: sameAs.length ? sameAs : undefined,
  }
  const site = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: settings.orgFullName || settings.orgName || 'HMTI UNTAD',
    inLanguage: 'id-ID',
    publisher: { '@id': `${SITE_URL}/#organization` },
  }
  return { '@context': 'https://schema.org', '@graph': [org, site] }
}
