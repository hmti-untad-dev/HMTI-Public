import type { CollectionConfig } from 'payload'
import { hasRole, publishedOrStaff } from '../access'
import { tidySlug } from '../lib/slug'

export const Articles: CollectionConfig = {
  slug: 'articles',
  typescript: { interface: 'Article' },
  labels: { singular: 'Berita', plural: 'Berita' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'publishedAt', '_status'], group: 'Konten' },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: hasRole('humas'),
    update: hasRole('humas'),
    delete: hasRole('humas'),
  },
  fields: [
    { name: 'title', type: 'text', label: 'Judul', required: true },
    { name: 'slug', type: 'text', label: 'Slug', required: true, unique: true, index: true, hooks: { beforeValidate: [tidySlug] }, admin: { description: 'Alamat halaman di situs, mis. "mimbar-akbar". Spasi dan huruf besar dirapikan otomatis.' } },
    {
      name: 'category',
      type: 'select',
      label: 'Kategori',
      defaultValue: 'berita',
      options: [
        { label: 'Berita', value: 'berita' },
        { label: 'Pengumuman', value: 'pengumuman' },
        { label: 'Artikel', value: 'artikel' },
      ],
    },
    { name: 'excerpt', type: 'textarea', label: 'Ringkasan' },
    { name: 'cover', type: 'upload', relationTo: 'media', label: 'Gambar sampul' },
    { name: 'content', type: 'richText', label: 'Isi' },
    { name: 'author', type: 'text', label: 'Penulis' },
    { name: 'publishedAt', type: 'date', label: 'Tanggal terbit' },
    { name: 'featured', type: 'checkbox', label: 'Sorotan', defaultValue: false },
    {
      name: 'gallery',
      type: 'array',
      label: 'Galeri foto',
      labels: { singular: 'Foto', plural: 'Foto' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Foto', required: true },
        { name: 'caption', type: 'text', label: 'Keterangan' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'sourceName', type: 'text', label: 'Sumber berita', admin: { description: 'Bila berita disadur, mis. "Situs Jurusan Teknologi Informasi UNTAD".' } },
        { name: 'sourceUrl', type: 'text', label: 'Tautan sumber' },
      ],
    },
  ],
}
