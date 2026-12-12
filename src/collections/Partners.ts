import type { CollectionConfig } from 'payload'
import { anyone, hasRole } from '../access'

export const Partners: CollectionConfig = {
  slug: 'partners',
  typescript: { interface: 'Partner' },
  labels: { singular: 'Mitra', plural: 'Mitra' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'role', 'contact', 'editions'], group: 'Konten' },
  access: {
    read: anyone,
    create: hasRole('humas', 'bisnis'),
    update: hasRole('humas', 'bisnis'),
    delete: hasRole('humas', 'bisnis'),
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nama', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Logo' },
    {
      name: 'logoOnDark',
      type: 'select',
      label: 'Logo di tema gelap',
      defaultValue: 'asli',
      options: [
        { label: 'Warna asli', value: 'asli' },
        { label: 'Putih (untuk logo bertinta hitam/gelap)', value: 'putih' },
        { label: 'Pelat putih (logo berwarna dengan tinta hitam)', value: 'pelat' },
      ],
      admin: { description: 'Logo tampil tanpa kotak. Pilih "Putih" bila logonya polos gelap sehingga tenggelam di tema gelap situs, atau "Pelat putih" bila logonya berwarna tapi punya teks/lambang hitam.' },
    },
    {
      name: 'logoDark',
      type: 'upload',
      relationTo: 'media',
      label: 'Logo versi tema gelap',
      admin: { description: 'Opsional. Logo resmi mitra untuk latar gelap (mis. versi teks putih). Bila diisi, logo ini dipakai di tema gelap dan pilihan "Logo di tema gelap" diabaikan.' },
    },
    { name: 'url', type: 'text', label: 'Situs' },
    {
      name: 'contact',
      type: 'text',
      label: 'Kontak',
      // Kontak internal untuk pengurus; tidak ikut ke API publik.
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { description: 'Tempel link Instagram atau WhatsApp, mis. https://instagram.com/nama atau https://wa.me/628xx. Hanya terlihat di admin.' },
    },
    {
      name: 'role',
      type: 'select',
      label: 'Peran',
      defaultValue: 'sponsor',
      options: [
        { label: 'Kolaborator', value: 'kolaborator' },
        { label: 'Sponsor utama', value: 'sponsor-utama' },
        { label: 'Sponsor', value: 'sponsor' },
        { label: 'Media partner', value: 'media' },
      ],
    },
    {
      name: 'editions',
      type: 'relationship',
      relationTo: 'editions',
      hasMany: true,
      label: 'Edisi kegiatan',
      admin: { description: 'Edisi yang didukung mitra ini; tampil di halaman edisi tersebut.' },
    },
    { name: 'order', type: 'number', label: 'Urutan', defaultValue: 0 },
  ],
}
