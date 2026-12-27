/** Data terstruktur (schema.org) per halaman. Fungsi murni; pemasangannya lewat components/ui/JsonLd.tsx. */
import type { Crumb } from './back'

const CONTEXT = 'https://schema.org' as const
const orgRef = (base: string) => ({ '@id': `${base}/#organization` })

/** "<" di-escape agar isi dari admin tidak bisa menutup tag script. */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

export const breadcrumbLd = (crumbs: readonly Crumb[], base: string) => ({
  '@context': CONTEXT,
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${base}${c.path}` })),
})

/** Offer hanya bila harga awalnya memang tampil di halaman (content/layanan.ts). */
export const serviceLd = (s: { name: string; slug: string; summary?: string | null; priceFrom?: number }, base: string) => ({
  '@context': CONTEXT,
  '@type': 'Service',
  name: s.name,
  serviceType: s.name,
  description: s.summary || undefined,
  url: `${base}/layanan/${s.slug}`,
  provider: { '@type': 'Organization', name: 'HMTI UNTAD', ...orgRef(base) },
  areaServed: { '@type': 'City', name: 'Palu' },
  offers: s.priceFrom ? { '@type': 'Offer', priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'IDR', minPrice: s.priceFrom } } : undefined,
})

export const workLd = (w: { name: string; slug: string; summary: string; url?: string | null; image?: string | null }, base: string) => ({
  '@context': CONTEXT,
  '@type': 'CreativeWork',
  name: w.name,
  description: w.summary,
  url: `${base}/riset/karya/${w.slug}`,
  image: w.image ? `${base}${w.image}` : undefined,
  sameAs: w.url || undefined,
  creator: { '@type': 'Organization', name: 'HMTI UNTAD', ...orgRef(base) },
})

export const itemListLd = (name: string, items: readonly string[]) => ({
  '@context': CONTEXT,
  '@type': 'ItemList',
  name,
  itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item })),
})

export const faqLd = (faqs: readonly { question: string; answer: string }[]) =>
  faqs.length === 0
    ? null
    : {
        '@context': CONTEXT,
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
      }
