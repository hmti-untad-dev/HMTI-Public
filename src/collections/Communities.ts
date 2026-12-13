import type { CollectionConfig } from 'payload'
import { anyone, hasRole } from '../access'

/**
 * Komunitas binaan HMTI UNTAD (mis. Programming Tadulako, Animedia Tadulako). Tampil di /tentang#komunitas.
 * Komunitas tanpa deskripsi tidak ditampilkan di situs, jadi entri boleh dibuat dulu lalu dilengkapi.
 */
export const Communities: CollectionConfig = {
  slug: 'communities',
  typescript: { interface: 'Community' },
  labels: { singular: 'Komunitas', plural: 'Komunitas binaan' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'tagline', 'order'], group: 'Kepengurusan' },
  access: {
    read: anyone,
    create: hasRole('humas', 'sekretaris'),
    update: hasRole('humas', 'sekretaris'),
    delete: hasRole('humas'),
  },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', label: 'Nama komunitas', required: true },
    { name: 'tagline', type: 'text', label: 'Slogan singkat', admin: { description: 'Satu kalimat, mis. "Belajar pemrograman, soft skill, dan kerja tim."' } },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      label: 'Logo',
      admin: { description: 'PNG berlatar transparan. Logo tampil di atas petak biru HMTI, jadi logo putih paling cocok.' },
    },
    { name: 'description', type: 'textarea', label: 'Penjelasan', admin: { description: '2–4 kalimat: komunitas ini apa, fokusnya, dan untuk siapa. Kosong = belum tampil di situs.' } },
    { name: 'focus', type: 'text', label: 'Yang dipelajari', admin: { description: 'Pisahkan dengan koma, mis. "HTML, CSS, JavaScript, Git, React, Golang".' } },
    { name: 'timelineTitle', type: 'text', label: 'Judul perjalanan', admin: { description: 'Judul di atas daftar berikut, mis. "Daftar ketua". Kosong = "Perjalanan angkatan".' } },
    {
      name: 'timeline',
      type: 'textarea',
      label: 'Angkatan / perjalanan / daftar ketua',
      admin: { description: 'Satu baris per angkatan: tahun | nama | catatan. Contoh: "2024 | Soyuz | HTML, CSS, JS, React/Golang".' },
    },
    {
      name: 'works',
      type: 'textarea',
      label: 'Karya dan proyek',
      admin: { description: 'Satu baris per karya: judul | link. Contoh: "Video Dies Natalis | https://www.instagram.com/p/...". Pastikan karyanya memang dikerjakan komunitas ini.' },
    },
    { name: 'benefits', type: 'text', label: 'Manfaat bergabung', admin: { description: 'Pisahkan dengan koma, mis. "Peluang kerja, Pengetahuan dan keterampilan, Relasi".' } },
    {
      name: 'alumniAt',
      type: 'textarea',
      label: 'Alumni berkarier di',
      admin: { description: 'Nama perusahaan/instansi, pisahkan dengan koma. Jangan tulis nama alumni.' },
    },
    {
      name: 'photos',
      type: 'array',
      label: 'Foto kegiatan',
      maxRows: 6,
      admin: { description: 'Maksimal 6 foto kegiatan komunitas (kelas, kebersamaan). Tampil sebagai petak persegi.' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true, label: 'Foto' },
        { name: 'caption', type: 'text', label: 'Keterangan' },
      ],
    },
    { name: 'audience', type: 'textarea', label: 'Siapa yang bisa bergabung' },
    { name: 'howToJoin', type: 'textarea', label: 'Cara bergabung' },
    {
      type: 'row',
      fields: [
        { name: 'website', type: 'text', label: 'Situs web' },
        { name: 'instagram', type: 'text', label: 'Instagram (link)' },
        { name: 'email', type: 'email', label: 'Email' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'discord', type: 'text', label: 'Discord (link)' },
        { name: 'linkedin', type: 'text', label: 'LinkedIn (link)' },
        { name: 'github', type: 'text', label: 'GitHub (link)' },
      ],
    },
    { name: 'order', type: 'number', label: 'Urutan', defaultValue: 0 },
  ],
}
