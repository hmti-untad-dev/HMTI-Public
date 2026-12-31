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
  alternates: { canonical: '/riset/karya' },
}

export default async function WorksPage() {
  const works = await getWorks()
  return (
    <>
      <PageHeader dither="kisi" eyebrow="Riset, Inovasi, dan Karya" title="Karya">
        Produk digital yang dikembangkan Departemen RINOYA bersama mitra.{' '}
        <Link href="/riset" className="text-link hover:underline">
          Arsip riset →
        </Link>
      </PageHeader>
      <Container className="py-12">
        {works.length === 0 ? (
          <Empty>Belum ada karya yang diterbitkan.</Empty>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((w) => (
              <li key={w.id}>
                <WorkCard item={w} as="h2" />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  )
}
