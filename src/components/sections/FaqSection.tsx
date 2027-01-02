import { getFaqs } from '@/lib/data'
import { groupFaqs } from '@/lib/faq'
import { faqLd } from '@/lib/schema'
import { TeemoEyes } from '../mascot/TeemoEyes'
import { Empty } from '../ui/Empty'
import { JsonLd } from '../ui/JsonLd'
import { Section } from '../ui/Section'
import { FaqChat } from './FaqChat'

/** `limit`: jumlah pertanyaan yang ditampilkan (beranda: 3, dengan tautan ke daftar lengkap di /layanan#faq). */
export async function FaqSection({ limit, tone = 'alt', id = 'faq' }: { limit?: number; tone?: 'default' | 'alt'; id?: string } = {}) {
  const all = await getFaqs()
  const faqs = limit ? all.slice(0, limit) : all
  return (
    <Section id={id} tone={tone} backdrop={limit ? <TeemoEyes /> : undefined} title="Pertanyaan yang sering diajukan" action={limit && all.length > limit ? { href: '/layanan#faq', label: 'Semua pertanyaan' } : undefined}>
      {/* Schema FAQ hanya di daftar lengkap (/layanan), supaya isinya tidak dobel dengan beranda. */}
      {!limit && <JsonLd data={faqLd(faqs)} />}
      {faqs.length === 0 ? <Empty>Belum ada pertanyaan.</Empty> : (
        <FaqChat
          groups={(limit ? [{ value: 'semua', label: '', items: faqs }] : groupFaqs(faqs)).map((g) => ({
            value: g.value,
            label: g.label,
            items: g.items.map((f) => ({ id: f.id, question: f.question, answer: f.answer })),
          }))}
          chat={!limit}
        />
      )}
    </Section>
  )
}
