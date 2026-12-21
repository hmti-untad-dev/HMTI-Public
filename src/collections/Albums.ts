import type { CollectionConfig } from 'payload'
import { anyone, hasRole } from '../access'
import { tidySlug } from '../lib/slug'

export const Albums: CollectionConfig = {
  slug: 'albums',
  typescript: { interface: 'Album' },
  labels: { singular: 'Album', plural: 'Album' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'year', 'bestOfYear'], group: 'Konten' },
  access: {
    read: anyone,
    create: hasRole('humas'),
    update: hasRole('humas'),
    delete: hasRole('humas'),
  },
  fields: [
    { name: 'title', type: 'text', label: 'Judul', required: true },
    { name: 'slug', type: 'text', label: 'Slug', required: true, unique: true, index: true, hooks: { beforeValidate: [tidySlug] }, admin: { description: 'Alamat halaman di situs, mis. "mimbar-akbar". Spasi dan huruf besar dirapikan otomatis.' } },
    { name: 'year', type: 'number', label: 'Tahun', required: true, index: true },
    { name: 'cover', type: 'upload', relationTo: 'media', label: 'Sampul' },
    { name: 'bestOfYear', type: 'checkbox', label: 'Masuk "The Best of" tahun ini', defaultValue: false },
    {
      name: 'photos',
      type: 'array',
      label: 'Foto',
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Foto', required: true },
        { name: 'caption', type: 'text', label: 'Keterangan foto', admin: { description: 'Tulisan di bawah foto saat dibuka di galeri.' } },
      ],
    },
  ],
}
