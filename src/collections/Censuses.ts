import type { CollectionConfig } from 'payload'
import { hasRole, publishedOrStaff } from '../access'
import { countError } from '../lib/census'

type Doc = { respondents?: number | null }
const notOverRespondents = (value: unknown, { data }: { data: Doc }) => countError(value, data?.respondents)

/** Sensus peminatan mahasiswa (RINOYA). Hanya angka total; tampil di bagian "Minat mahasiswa" halaman Riset. */
export const Censuses: CollectionConfig = {
  slug: 'censuses',
  typescript: { interface: 'Census' },
  labels: { singular: 'Sensus Peminatan', plural: 'Sensus Peminatan' },
  admin: {
    useAsTitle: 'year',
    defaultColumns: ['year', 'respondents', 'period', '_status'],
    group: 'Konten',
    description: 'Hasil sensus peminatan per tahun. Isi angka totalnya saja, jangan nama atau NIM responden.',
  },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: hasRole('humas', 'sekretaris'),
    update: hasRole('humas', 'sekretaris'),
    delete: hasRole('humas', 'sekretaris'),
  },
  fields: [
    { name: 'year', type: 'number', label: 'Tahun', required: true, unique: true, index: true, min: 2014, max: 2100 },
    { name: 'period', type: 'text', label: 'Waktu pengisian', admin: { description: 'Mis. "16 Februari – 4 Maret 2026".' } },
    { name: 'respondents', type: 'number', label: 'Jumlah responden', required: true, min: 1 },
    {
      name: 'cohorts',
      type: 'array',
      label: 'Asal angkatan',
      labels: { singular: 'Angkatan', plural: 'Angkatan' },
      fields: [
        { name: 'year', type: 'number', label: 'Angkatan', required: true, min: 2000, max: 2100 },
        { name: 'count', type: 'number', label: 'Jumlah', required: true, validate: notOverRespondents },
      ],
    },
    {
      name: 'interests',
      type: 'array',
      label: 'Bidang minat',
      labels: { singular: 'Bidang', plural: 'Bidang' },
      required: true,
      minRows: 1,
      admin: { description: 'Satu responden boleh memilih lebih dari satu bidang.' },
      fields: [
        { name: 'name', type: 'text', label: 'Bidang', required: true },
        { name: 'count', type: 'number', label: 'Jumlah pemilih', required: true, validate: notOverRespondents },
      ],
    },
    {
      name: 'obstacles',
      type: 'array',
      label: 'Kendala belajar',
      labels: { singular: 'Kendala', plural: 'Kendala' },
      admin: { description: 'Urutkan dari yang paling banyak disebut.' },
      fields: [{ name: 'text', type: 'text', label: 'Kendala', required: true }],
    },
    { name: 'note', type: 'textarea', label: 'Catatan', admin: { description: 'Tampil di bawah grafik.' } },
  ],
}
