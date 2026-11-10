import type { CollectionConfig } from 'payload'
import { anyone, hasRole, staffOnlyField } from '../access'

/** Orang dipakai ulang lintas periode. NIM & kontak tidak pernah tampil di API publik. */
export const People: CollectionConfig = {
  slug: 'people',
  typescript: { interface: 'Person' },
  labels: { singular: 'Anggota', plural: 'Anggota' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'angkatan', 'instagram'],
    group: 'Kepengurusan',
    components: { beforeListTable: ['/components/admin/PeriodTabs#PeriodTabs'] },
    pagination: { defaultLimit: 100 },
  },
  access: {
    read: anyone,
    create: hasRole('sekretaris'),
    update: hasRole('sekretaris'),
    delete: hasRole(),
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nama', required: true, admin: { description: 'Nama lengkap seperti yang ingin tampil di situs.' } },
    { name: 'photo', type: 'upload', relationTo: 'media', label: 'Foto', admin: { description: 'Foto tegak (potret) paling rapi. Foto berdua/bertiga boleh: pilih wajah orang ini di Fokus foto di bawah.' } },
    {
      name: 'photoFocus',
      type: 'group',
      label: 'Fokus foto',
      admin: {
        description: 'Untuk foto berisi lebih dari satu orang: pilih wajah orang ini agar potretnya hanya menampilkan dia.',
        components: { Field: { path: '/components/admin/FocusPicker#FocusPicker', clientProps: { photoField: 'photo' } } },
      },
      fields: [
        { name: 'x', type: 'number', min: 0, max: 100 },
        { name: 'y', type: 'number', min: 0, max: 100 },
        { name: 'zoom', type: 'number', min: 1, max: 6 },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'angkatan', type: 'number', label: 'Angkatan', admin: { width: '33%', description: 'Tahun masuk, mis. 2023.' } },
        { name: 'nim', type: 'text', label: 'NIM', access: { read: staffOnlyField }, admin: { width: '33%', description: 'Tidak tampil di situs.' } },
        { name: 'phone', type: 'text', label: 'Nomor HP', access: { read: staffOnlyField }, admin: { width: '34%', description: 'Tidak tampil di situs.' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'instagram', type: 'text', label: 'Instagram', admin: { width: '50%', description: 'Tautan profil atau @nama. Tampil sebagai ikon di Kepengurusan.' } },
        { name: 'linkedin', type: 'text', label: 'LinkedIn', admin: { width: '50%', description: 'Tautan profil LinkedIn (opsional).' } },
      ],
    },
    {
      // Hanya tampilan di admin (tanpa kolom database), supaya API situs tidak ikut memuat daftar jabatan.
      name: 'jabatan',
      type: 'ui',
      label: 'Jabatan per periode',
      admin: { components: { Field: '/components/admin/PersonMemberships#PersonMemberships' } },
    },
  ],
}
