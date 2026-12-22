import type { CollectionConfig } from 'payload'
import { hasRole, publishedOrStaff } from '../access'
import { tidySlug } from '../lib/slug'
import { httpsUrlError, WORK_STATUSES } from '../lib/works'

/** Produk digital Departemen RINOYA bersama mitra. Tampil di /riset/karya. Tanpa data tim pengembang. */
export const Works: CollectionConfig = {
  slug: 'works',
  typescript: { interface: 'Work' },
  labels: { singular: 'Karya', plural: 'Karya' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'status', 'featured', 'order', '_status'],
    group: 'Konten',
    description: 'Produk digital RINOYA. Jangan isi nama tim, NIM, email, atau nomor HP.',
  },
  versions: { drafts: true },
  defaultSort: 'order',
  access: {
    read: publishedOrStaff,
    create: hasRole('humas', 'sekretaris'),
    update: hasRole('humas', 'sekretaris'),
    delete: hasRole('humas', 'sekretaris'),
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nama karya', required: true },
    { name: 'slug', type: 'text', label: 'Slug', required: true, unique: true, index: true, hooks: { beforeValidate: [tidySlug] }, admin: { description: 'Alamat halaman, mis. "kabelota" → /riset/karya/kabelota.' } },
    { name: 'summary', type: 'textarea', label: 'Ringkasan', required: true, maxLength: 200, admin: { description: '1–2 kalimat. Tampil di kartu.' } },
    { name: 'description', type: 'textarea', label: 'Deskripsi', admin: { description: 'Pisahkan paragraf dengan satu baris kosong.' } },
    { name: 'status', type: 'select', label: 'Status', required: true, defaultValue: 'dikembangkan', options: WORK_STATUSES.map((s) => ({ ...s })) },
    { name: 'statusNote', type: 'text', label: 'Keterangan status', admin: { description: 'Mis. "Uji coba gratis sampai 9 Januari 2027".' } },
    { name: 'releasedAt', type: 'date', label: 'Tanggal rilis', admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' } } },
    { name: 'partner', type: 'text', label: 'Mitra / pengelola', admin: { description: 'Mis. "HMTS-FT UNTAD (Powered by RINOYA)".' } },
    { name: 'url', type: 'text', label: 'Tautan produk', validate: httpsUrlError, admin: { description: 'Opsional, diawali https://' } },
    {
      name: 'achievements',
      type: 'array',
      label: 'Prestasi',
      labels: { singular: 'Prestasi', plural: 'Prestasi' },
      fields: [{ name: 'text', type: 'text', label: 'Prestasi', required: true }],
    },
    { name: 'cover', type: 'upload', relationTo: 'media', label: 'Gambar sampul', required: true, admin: { description: 'Tangkapan layar produk.' } },
    {
      name: 'gallery',
      type: 'array',
      label: 'Galeri',
      labels: { singular: 'Foto', plural: 'Foto' },
      admin: { description: 'Foto kegiatan dan tampilan tambahan. Pastikan orang di foto tidak keberatan.' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Foto', required: true },
        { name: 'caption', type: 'text', label: 'Keterangan' },
      ],
    },
    { name: 'featured', type: 'checkbox', label: 'Tampil di beranda', defaultValue: false },
    { name: 'order', type: 'number', label: 'Urutan', defaultValue: 0 },
  ],
}
