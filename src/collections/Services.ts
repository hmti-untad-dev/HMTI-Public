import type { CollectionConfig } from 'payload'
import { anyone, hasRole } from '../access'
import { tidySlug } from '../lib/slug'

export const Services: CollectionConfig = {
  slug: 'services',
  typescript: { interface: 'Service' },
  labels: { singular: 'Layanan', plural: 'Layanan' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'group', 'active'], group: 'Layanan' },
  access: {
    read: anyone,
    create: hasRole(),
    update: hasRole('sekretaris', 'inventaris', 'bisnis'),
    delete: hasRole(),
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nama', required: true },
    { name: 'slug', type: 'text', label: 'Slug', required: true, unique: true, index: true, hooks: { beforeValidate: [tidySlug] }, admin: { description: 'Alamat halaman di situs, mis. "mimbar-akbar". Spasi dan huruf besar dirapikan otomatis.' } },
    {
      name: 'group',
      type: 'select',
      label: 'Kelompok',
      required: true,
      options: [
        { label: 'Organisasi', value: 'organisasi' },
        { label: 'Bisnis', value: 'bisnis' },
      ],
    },
    { name: 'summary', type: 'textarea', label: 'Ringkasan' },
    { name: 'description', type: 'richText', label: 'Deskripsi' },
    { name: 'active', type: 'checkbox', label: 'Aktif menerima permintaan', defaultValue: true },
    { name: 'order', type: 'number', label: 'Urutan', defaultValue: 0 },
    {
      name: 'formFields',
      type: 'array',
      label: 'Field formulir',
      admin: { description: 'Isian yang diminta dari pemohon di halaman layanan ini. Urutan di sini = urutan di formulir.' },
      fields: [
        { name: 'name', type: 'text', label: 'Kode isian', required: true, admin: { description: 'Huruf kecil tanpa spasi, mis. nama_kegiatan. Jangan diubah setelah ada permintaan masuk.' } },
        { name: 'label', type: 'text', label: 'Pertanyaan yang tampil', required: true, admin: { description: 'Mis. "Nama kegiatan".' } },
        {
          name: 'type',
          type: 'select',
          label: 'Jenis isian',
          defaultValue: 'text',
          options: [
            { label: 'Teks singkat', value: 'text' },
            { label: 'Teks panjang', value: 'textarea' },
            { label: 'Email', value: 'email' },
            { label: 'Nomor telepon', value: 'tel' },
            { label: 'Tanggal', value: 'date' },
            { label: 'Unggah berkas', value: 'file' },
          ],
        },
        { name: 'required', type: 'checkbox', label: 'Wajib diisi', defaultValue: false },
      ],
    },
  ],
}
