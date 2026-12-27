/**
 * Teks hasil audit SEO, Desember 2026: tagline memakai nama prodi, hero beranda, syarat peminjaman tanpa KTP/KTM,
 * dan 18 FAQ baru (scripts/data/faq-2026-12.ts).
 * Jalankan saat server mati: npx payload run scripts/teks-beranda-2026-12.ts
 * Aman diulang: hanya mengganti teks yang masih sama dengan versi lama, jadi suntingan admin tidak tertimpa.
 */
import { getPayload } from 'payload'

import config from '../src/payload.config'
import { FAQ_BARU, FAQ_LAMA } from './data/faq-2026-12'

const payload = await getPayload({ config })
const s = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
const swap = (now: string | null | undefined, old: string[], next: string) => (now && old.includes(now.trim()) ? next : now)
const PERKENALAN = 'Rumah mahasiswa S1 Teknik Informatika UNTAD di Palu sejak 2014.'
const AJAKAN = 'Lihat program kerja kami, atau ajak kami bekerja sama.'

await payload.updateGlobal({
  slug: 'site-settings',
  data: {
    tagline: s.tagline?.replace('mahasiswa Teknologi Informasi', 'mahasiswa S1 Teknik Informatika'),
    hero: {
      ...s.hero,
      subheadline: swap(
        s.hero?.subheadline,
        ['Himpunan Mahasiswa Teknik Informatika Universitas Tadulako.', `${PERKENALAN} ${AJAKAN}`],
        `${PERKENALAN}\n${AJAKAN}`,
      ),
      ctaLabel: swap(s.hero?.ctaLabel, ['Kenali Kami'], 'Lihat Kegiatan'),
      ctaHref: s.hero?.ctaLabel?.trim() === 'Kenali Kami' ? swap(s.hero?.ctaHref, ['/tentang'], '/kegiatan') : s.hero?.ctaHref,
    },
  },
})

const services = (await payload.find({ collection: 'services', limit: 100, depth: 0 })).docs
const idsOf = (slugs: string[] = []) => slugs.flatMap((slug) => services.find((v) => v.slug === slug)?.id ?? [])

const { docs } = await payload.find({ collection: 'faqs', limit: 200, depth: 0 })
for (const f of docs) {
  const lama = FAQ_LAMA[f.question]
  const answer = f.answer.replace(' menyertakan foto KTP/KTM,', '')
  // Topik bawaan kolom baru adalah "himpunan"; FAQ lama yang belum ditautkan ke layanan diberi topik yang benar.
  if (lama && !f.services?.length) await payload.update({ collection: 'faqs', id: f.id, data: { answer, topic: lama.topic, services: idsOf(lama.services) } })
  else if (answer !== f.answer) await payload.update({ collection: 'faqs', id: f.id, data: { answer } })
}
for (const [i, f] of FAQ_BARU.entries()) {
  if (docs.some((d) => d.question === f.question)) continue
  await payload.create({ collection: 'faqs', data: { question: f.question, answer: f.answer, topic: f.topic, services: idsOf(f.services), order: 10 + i } })
}
payload.logger.info('Teks beranda dan FAQ diperbarui.')
process.exit(0)
