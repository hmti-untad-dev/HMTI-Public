import { getArticles } from '@/lib/data'
import { ArticleCard } from '../cards/ArticleCard'
import { Empty } from '../ui/Empty'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

/** HP: baris geser (satu kartu terlihat, berikutnya mengintip); layar lebar: tiga kolom. */
export async function NewsPreview() {
  const { docs } = await getArticles({ limit: 3 })
  return (
    <Section title="Berita" action={{ href: '/berita', label: 'Semua berita' }}>
      {docs.length === 0 ? (
        <Empty>Belum ada berita.</Empty>
      ) : (
        <Reveal as="ul" stagger className="snap-row md:grid md:grid-cols-3 md:gap-6 md:overflow-visible">
          {docs.map((a) => (
            <li key={a.id} className="w-[80%] md:w-auto">
              <ArticleCard article={a} />
            </li>
          ))}
        </Reveal>
      )}
    </Section>
  )
}
