import type { CollectionConfig } from 'payload'
import { anyone, hasRole } from '../access'
import { FAQ_TOPICS } from '../lib/faq'

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  typescript: { interface: 'Faq' },
  labels: { singular: 'FAQ', plural: 'FAQ' },
  admin: { useAsTitle: 'question', defaultColumns: ['question', 'topic', 'order'], group: 'Konten' },
  access: {
    read: anyone,
    create: hasRole('humas', 'sekretaris'),
    update: hasRole('humas', 'sekretaris'),
    delete: hasRole('humas', 'sekretaris'),
  },
  fields: [
    { name: 'question', type: 'text', label: 'Pertanyaan', required: true },
    { name: 'answer', type: 'textarea', label: 'Jawaban', required: true },
    { name: 'topic', type: 'select', label: 'Topik', defaultValue: 'himpunan', options: FAQ_TOPICS.map((t) => ({ ...t })), admin: { description: 'Kelompok pertanyaan di halaman Layanan.' } },
    { name: 'services', type: 'relationship', relationTo: 'services', hasMany: true, label: 'Tampil juga di layanan', admin: { description: 'Opsional. Pertanyaan ini ikut tampil di halaman layanan yang dipilih.' } },
    { name: 'order', type: 'number', label: 'Urutan', defaultValue: 0 },
  ],
}
