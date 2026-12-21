import type { CollectionConfig } from 'payload'
import { anyone, hasRole } from '../access'
import { INSTAGRAM_URL_ERROR, isInstagramUrl } from '../lib/research'

/** Postingan Instagram "Digital Digest" yang tampil sebagai kartu di halaman Riset. */
export const Digests: CollectionConfig = {
  slug: 'digests',
  typescript: { interface: 'Digest' },
  labels: { singular: 'Digital Digest', plural: 'Digital Digest' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'type', 'date'], group: 'Konten' },
  access: {
    read: anyone,
    create: hasRole('humas', 'sekretaris'),
    update: hasRole('humas', 'sekretaris'),
    delete: hasRole('humas', 'sekretaris'),
  },
  fields: [
    { name: 'title', type: 'text', label: 'Judul', required: true },
    { name: 'date', type: 'date', label: 'Tanggal posting', required: true, admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' } } },
    {
      name: 'url',
      type: 'text',
      label: 'Tautan Instagram',
      required: true,
      unique: true,
      validate: (value: unknown) => isInstagramUrl(value) || INSTAGRAM_URL_ERROR,
    },
    {
      name: 'type',
      type: 'select',
      label: 'Jenis',
      required: true,
      defaultValue: 'edukasi',
      options: [
        { label: 'Edukasi', value: 'edukasi' },
        { label: 'Info lomba', value: 'lomba' },
      ],
    },
    {
      name: 'research',
      type: 'relationship',
      relationTo: 'researches',
      label: 'Riset terkait (opsional)',
      admin: { description: 'Isi hanya bila postingan ini memang membahas riset tersebut.' },
    },
  ],
}
