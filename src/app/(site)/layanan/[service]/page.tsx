import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { WebWorksStrip } from '@/components/sections/WebWorksStrip'
import { Container } from '@/components/ui/Container'
import { Accordion } from '@/components/ui/Accordion'
import { Button } from '@/components/ui/Button'
import { ContactForm } from '@/components/ui/ContactForm'
import { LetterRequestForm } from '@/components/ui/LetterRequestForm'
import { JsonLd } from '@/components/ui/JsonLd'
import { PageHeader } from '@/components/ui/PageHeader'
import { RichText } from '@/components/ui/RichText'
import { ServiceFlow } from '@/components/ui/ServiceFlow'
import { LAYANAN, rupiah } from '@/content/layanan'
import { faqsForService } from '@/lib/faq'
import { SITE_URL } from '@/lib/agent-content'
import { serviceLd } from '@/lib/schema'
import { getActiveLoans, getFaqs, getPublicInventory, getService } from '@/lib/data'

/** Petunjuk kolom keterangan per layanan organisasi. */
const LETTER_HINT: Record<string, string> = {
  'peminjaman-inventaris': 'Tambahkan keperluan peminjaman, narahubung, dan rencana waktu pengambilan barang.',
  penyuratan: 'Jelaskan surat yang kamu butuhkan dan untuk keperluan apa.',
  'media-partner': 'Sebutkan nama kegiatan, tanggal, dan bentuk publikasi yang diharapkan.',
  'kerja-sama': 'Jelaskan bentuk kerja sama yang ditawarkan dan narahubungnya.',
}

export async function generateMetadata({ params }: { params: Promise<{ service: string }> }): Promise<Metadata> {
  const service = await getService((await params).service)
  return service ? { title: service.name, description: service.summary ?? undefined, alternates: { canonical: `/layanan/${service.slug}` } } : {}
}

export default async function ServicePage({ params }: { params: Promise<{ service: string }> }) {
  const { service: slug } = await params
  const service = await getService(slug)
  if (!service) notFound()
  const info = LAYANAN[service.slug]
  const faqs = faqsForService(await getFaqs(), service.id)
  const isLoan = service.slug === 'peminjaman-inventaris'
  const [inventory, loans] = isLoan ? await Promise.all([getPublicInventory(), getActiveLoans()]) : [[], []]
  const loan = isLoan ? { items: inventory.filter((i) => i.loanable), loans } : undefined

  return (
    <>
      <JsonLd data={serviceLd({ ...service, priceFrom: info?.price?.from }, SITE_URL)} />
      <PageHeader dither="kisi" eyebrow={service.group === 'bisnis' ? 'Layanan bisnis' : 'Layanan organisasi'} title={service.name}>
        <p>{service.summary}</p>
        {info?.price && (
          <p className="mt-5 text-base">
            <span className="block font-display text-2xl font-bold text-ink">Mulai {rupiah(info.price.from)}</span>
            {info.price.note}
          </p>
        )}
        {service.active && (
          <Button href="#ajukan" className="mt-6 min-h-11">
            Ajukan sekarang
          </Button>
        )}
      </PageHeader>
      <Container className="space-y-14 py-12">
        {service.description && <RichText data={service.description} />}
        {info && (
          <div className="grid max-w-4xl gap-10 md:grid-cols-2">
            {[
              { title: 'Yang bisa kami bantu', items: info.does },
              { title: 'Yang perlu kamu siapkan', items: info.prepare },
            ].map((b) => (
              <section key={b.title}>
                <h2 className="font-display text-2xl font-bold">{b.title}</h2>
                <ul className="mt-4 divide-y divide-line border-y border-line">
                  {b.items.map((t) => (
                    <li key={t} className="py-3">
                      {t}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
        {service.slug === 'jasa-website' && <WebWorksStrip />}
        {info && (
          <section aria-labelledby="alur-judul">
            <h2 id="alur-judul" className="mb-6 font-display text-2xl font-bold">
              Alurnya
            </h2>
            <ServiceFlow flow={info.flow} />
          </section>
        )}
        {service.active ? (
          <section id="ajukan" aria-labelledby="ajukan-judul" className="max-w-3xl scroll-mt-28">
            <h2 id="ajukan-judul" className="font-display text-2xl font-bold">
              Ajukan {service.name.toLowerCase()}
            </h2>
            {service.group === 'organisasi' ? (
              <>
                <p className="mb-6 mt-1 text-ink-muted">
                  Unggah surat resmi dari organisasi atau instansimu. Suratnya langsung diterima pengurus, dan kamu mendapat kode untuk melacak statusnya.
                </p>
                <LetterRequestForm service={service.slug} serviceName={service.name} hint={LETTER_HINT[service.slug]} loan={loan} />
              </>
            ) : (
              <>
                <p className="mb-6 mt-1 text-ink-muted">Permintaanmu masuk ke pengurus yang menangani layanan ini dan dibalas lewat email atau WhatsApp.</p>
                <ContactForm
                  source="layanan"
                  topic={service.name}
                  hint="Jelaskan kebutuhan, contoh referensi bila ada, dan tenggat waktu."
                  submitLabel="Kirim permintaan"
                />
              </>
            )}
          </section>
        ) : (
          <p className="text-ink-muted">Layanan ini sedang tidak menerima permintaan.</p>
        )}
        {faqs.length > 0 && (
          <section aria-labelledby="tanya-judul" className="max-w-3xl">
            <h2 id="tanya-judul" className="mb-4 font-display text-2xl font-bold">
              Yang sering ditanyakan
            </h2>
            <Accordion items={faqs.map((f) => ({ id: String(f.id), title: f.question, content: <p className="max-w-2xl text-ink-muted">{f.answer}</p> }))} />
          </section>
        )}
      </Container>
    </>
  )
}
