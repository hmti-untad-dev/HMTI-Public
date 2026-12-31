import type { CollectionConfig, PayloadRequest } from 'payload'
import { anyone, hasRole } from '../access'
import { sameName } from '../lib/chairs'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  typescript: { interface: 'Testimonial' },
  labels: { singular: 'Testimoni', plural: 'Testimoni' },
  admin: { useAsTitle: 'authorName', defaultColumns: ['authorName', 'authorRole', 'kind'], group: 'Konten' },
  access: {
    read: anyone,
    create: hasRole('humas'),
    update: hasRole('humas'),
    delete: hasRole('humas'),
  },
  fields: [
    {
      name: 'authorName',
      type: 'text',
      label: 'Nama',
      required: true,
      // Pesan Ketua Umum dicocokkan lewat nama. Nama yang tidak dikenal ditolak di sini, supaya pesannya tidak hilang diam-diam.
      validate: async (value: string | null | undefined, { siblingData, req }: { siblingData: { kind?: string | null }; req: PayloadRequest }) => {
        if (!value?.trim()) return 'Nama wajib diisi.'
        if (siblingData?.kind !== 'ketua') return true
        const { docs } = await req.payload.find({ collection: 'memberships', where: { position: { equals: 'ketua' } }, limit: 100, depth: 1, req })
        const names = [...new Set(docs.flatMap((m) => (typeof m.person === 'object' && m.person ? [m.person.name] : [])))]
        return names.some((n) => sameName(n, value)) || `Nama ini belum tercatat sebagai Ketua Umum di Kepengurusan. Yang tercatat: ${names.join(', ')}.`
      },
    },
    { name: 'authorRole', type: 'text', label: 'Peran', admin: { description: 'Mis. "Alumni 2020", "Mitra"' } },
    { name: 'quote', type: 'textarea', label: 'Kutipan', required: true },
    { name: 'photo', type: 'upload', relationTo: 'media', label: 'Foto' },
    {
      name: 'sourceUrl',
      type: 'text',
      label: 'Sumber kutipan',
      admin: { description: 'Opsional. Tautan berita atau dokumen tempat kutipan ini dimuat.' },
    },
    {
      name: 'edition',
      type: 'relationship',
      relationTo: 'editions',
      label: 'Edisi kegiatan',
      admin: { position: 'sidebar', description: 'Opsional. Bila diisi, kutipan juga tampil di halaman edisi dan program kegiatan itu.' },
    },
    {
      name: 'kind',
      type: 'select',
      label: 'Jenis',
      defaultValue: 'testimoni',
      options: [
        { label: 'Testimoni (bagian Prestasi & Testimoni)', value: 'testimoni' },
        { label: 'Kutipan tokoh (bagian Jejak Kepemimpinan)', value: 'tokoh' },
        { label: 'Pesan Ketua Umum (dibuka dari kartunya di Jejak Kepemimpinan)', value: 'ketua' },
        { label: 'Pesan dosen pendiri (bagian Sejarah di Tentang)', value: 'dosen' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'order', type: 'number', label: 'Urutan', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
