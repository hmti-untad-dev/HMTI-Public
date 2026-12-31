import type { CollectionConfig } from 'payload'
import { hasRole, isStaff } from '../access'
import { LPJ_KINDS, LPJ_STATUS } from '../lib/lpj'

const area = (name: string, label: string, description: string) => ({ name, type: 'textarea' as const, label, admin: { rows: 4, description } })

/**
 * Pelajaran dari LPJ kepengurusan lama: apa yang dijalankan, hasil, kendala, dan saran per kegiatan. Hanya untuk
 * pengurus yang masuk admin. Tanpa stambuk, rincian dana, dan surat peringatan; berkas aslinya tetap di Drive.
 */
export const LpjReferences: CollectionConfig = {
  slug: 'lpj-references',
  typescript: { interface: 'LpjReference' },
  labels: { singular: 'Referensi LPJ', plural: 'Referensi LPJ' },
  admin: {
    group: 'Kepengurusan',
    useAsTitle: 'title',
    components: { views: { list: { Component: '/components/admin/LpjListView#LpjListView' } } },
  },
  defaultSort: ['-period.year', 'title'],
  access: {
    read: isStaff,
    create: hasRole('sekretaris'),
    update: hasRole('sekretaris'),
    delete: hasRole('sekretaris'),
  },
  fields: [
    { name: 'title', type: 'text', label: 'Kegiatan', required: true, maxLength: 160 },
    {
      name: 'kind',
      type: 'select',
      label: 'Folder',
      required: true,
      defaultValue: 'kepengurusan',
      index: true,
      options: LPJ_KINDS.map(({ value, label }) => ({ value, label })),
      admin: { description: 'LPJ Kepengurusan untuk laporan akhir satu periode, LPJ Kegiatan untuk laporan panitia satu kegiatan.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'period', type: 'relationship', relationTo: 'periods', label: 'Periode', required: true, index: true, admin: { width: '50%', allowCreate: false } },
        {
          name: 'status',
          type: 'select',
          label: 'Status',
          required: true,
          defaultValue: 'terlaksana',
          index: true,
          options: LPJ_STATUS.map((o) => ({ ...o })),
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'program', type: 'relationship', relationTo: 'programs', label: 'Program kerja', index: true, admin: { width: '50%', allowCreate: false, description: 'Kosongkan bila tidak ada padanannya.' } },
        { name: 'department', type: 'relationship', relationTo: 'departments', label: 'Departemen', index: true, admin: { width: '50%', allowCreate: false } },
      ],
    },
    area('activity', 'Yang dijalankan', 'Bentuk kegiatan, waktu, dan tempat secara singkat.'),
    area('result', 'Hasil', 'Satu hal per baris.'),
    area('obstacles', 'Kendala', 'Satu hal per baris.'),
    area('suggestions', 'Saran untuk pengurus berikutnya', 'Satu hal per baris.'),
    { name: 'sourceUrl', type: 'text', label: 'Tautan berkas asli', admin: { description: 'Tautan LPJ di Drive. Hanya terlihat di admin.' } },
  ],
}
