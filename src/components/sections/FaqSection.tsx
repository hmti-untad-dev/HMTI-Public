import { getFaqs } from '@/lib/data'
import { Empty } from '../ui/Empty'
import { Section } from '../ui/Section'
import { FaqChat } from './FaqChat'

/** `limit`: jumlah pertanyaan yang ditampilkan (beranda: 3, dengan tautan ke daftar lengkap di /layanan#faq). */
export async function FaqSection({ limit, tone = 'alt', id = 'faq' }: { limit?: number; tone?: 'default' | 'alt'; id?: string } = {}) {
  const all = await getFaqs()
  const faqs = limit ? all.slice(0, limit) : all
  return (
    <Section id={id} tone={tone} title="Pertanyaan yang sering diajukan" action={limit && all.length > limit ? { href: '/layanan#faq', label: 'Semua pertanyaan' } : undefined}>
      {faqs.length === 0 ? <Empty>Belum ada pertanyaan.</Empty> : <FaqChat items={faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer }))} chat={!limit} />}
    </Section>
  )
}
