import type { Metadata } from 'next'

import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

import { OpenForm } from './OpenForm'

const FORM_URL = 'https://tally.so/r/RWRrD4'

// Tautan yang dibagikan ke alumni: pratinjaunya bergambar sendiri, lalu pengunjung diantar ke form Tally.
// Bukan redirect server, karena aplikasi chat akan mengikutinya dan menampilkan pratinjau Tally.
export const metadata: Metadata = {
  title: 'Pengurus HMTI dari Masa ke Masa',
  description: 'Pernah menjadi pengurus HMTI UNTAD? Bantu lengkapi arsip himpunan dengan nama, jabatan, dan fotomu. Sekitar 3 menit.',
  alternates: { canonical: '/pengurus-lama' },
  robots: { index: false },
}

export default function FormerBoardPage() {
  return (
    <>
      <OpenForm url={FORM_URL} />
      <PageHeader dither="punggung" eyebrow="Untuk pengurus terdahulu" title="Dari Masa ke Masa">
        Bantu lengkapi arsip HMTI UNTAD dengan nama, jabatan, dan fotomu semasa menjadi pengurus. Sekitar 3 menit.
      </PageHeader>
      <Container className="py-12">
        <p className="max-w-2xl text-ink-muted">Form akan terbuka sendiri. Kalau tidak, tekan tombol ini.</p>
        <Button href={FORM_URL} className="mt-6 min-h-11">
          Isi form
        </Button>
      </Container>
    </>
  )
}
