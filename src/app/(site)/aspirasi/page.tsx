import type { Metadata } from 'next'

import { ContactForm } from '@/components/ui/ContactForm'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

export const metadata: Metadata = {
  title: 'Aspirasi',
  description: 'Sampaikan aspirasi, kritik, dan saran mahasiswa Informatika Universitas Tadulako kepada HMTI UNTAD.',
  alternates: { canonical: '/aspirasi' },
}

export default function AspirationPage() {
  return (
    <>
      <PageHeader dither="cahaya" eyebrow="Suara mahasiswa" title="Aspirasi">
        Sampaikan saran, kritik, atau ide untuk himpunan.
      </PageHeader>
      <Container className="py-12">
        <div className="max-w-3xl">
          <ContactForm source="kontak" topic="Aspirasi" hint="Ceritakan saran, kritik, atau idemu sejelas mungkin." submitLabel="Kirim aspirasi" />
        </div>
      </Container>
    </>
  )
}
