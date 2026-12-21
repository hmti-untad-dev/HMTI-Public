import { APIError, type CollectionConfig } from 'payload'
import { hasRole, REGISTRY_ROLES } from '../access'
import { formatStambuk, MEMBER_STATUS, PRODI } from '../lib/member-registry'

/**
 * Buku induk keanggotaan: semua mahasiswa TI dan SI per angkatan beserta statusnya, termasuk alumni. Terpisah dari
 * Anggota (people), yang hanya memuat pengurus dan tampil di situs. Koleksi ini tidak pernah dibuka untuk publik.
 */
export const MemberRecords: CollectionConfig = {
  slug: 'member-records',
  typescript: { interface: 'MemberRecord' },
  labels: { singular: 'Data anggota', plural: 'Pendataan Anggota' },
  disableDuplicate: true,
  admin: {
    group: 'Kepengurusan',
    useAsTitle: 'name',
    components: { views: { list: { Component: '/components/admin/RegistryListView#RegistryListView' } } },
  },
  defaultSort: 'name',
  access: {
    read: hasRole(...REGISTRY_ROLES),
    create: hasRole('sekretaris'),
    update: hasRole('sekretaris'),
    delete: hasRole('sekretaris'),
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (typeof data?.stambuk === 'string') data.stambuk = formatStambuk(data.stambuk)
        if (typeof data?.name === 'string') data.name = data.name.trim().replace(/\s+/g, ' ')
        return data
      },
    ],
    beforeChange: [
      // Data ganda dari buku induk lama tetap bisa dibuka dan disimpan; yang dicegah hanya menambah yang baru.
      async ({ data, originalDoc, req, context }) => {
        if (context.importRegistry || !data.stambuk || data.stambuk === originalDoc?.stambuk) return data
        const { docs } = await req.payload.find({ collection: 'member-records', where: { stambuk: { equals: data.stambuk } }, limit: 1, depth: 0, req })
        if (docs[0] && docs[0].id !== originalDoc?.id) throw new APIError(`Stambuk ${data.stambuk} sudah tercatat atas nama ${docs[0].name}.`, 400, null, true)
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nama', required: true, maxLength: 160, admin: { description: 'Nama lengkap. Gelar ditulis setelah koma, mis. "Nama Lengkap, S.Kom."' } },
    {
      type: 'row',
      fields: [
        { name: 'stambuk', type: 'text', label: 'Stambuk', required: true, index: true, maxLength: 24, admin: { width: '34%', description: 'Mis. F551 24 001. Spasi dirapikan otomatis.' } },
        { name: 'prodi', type: 'select', label: 'Program studi', required: true, options: [...PRODI], admin: { width: '33%' } },
        { name: 'angkatan', type: 'number', label: 'Angkatan', required: true, index: true, min: 2000, max: 2100, admin: { width: '33%', description: 'Tahun masuk, mis. 2024.' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'status', type: 'select', label: 'Status', required: true, index: true, options: [...MEMBER_STATUS], admin: { width: '50%', description: 'Ubah ke Purna (alumni) setelah lulus.' } },
        { name: 'algomatik', type: 'text', label: 'Algomatik', maxLength: 40, admin: { width: '50%', description: 'Angkatan kaderisasi yang diikuti, mis. Algomatik XIII. Kosongkan bila belum ikut.' } },
      ],
    },
    { name: 'note', type: 'text', label: 'Keterangan', maxLength: 200, admin: { description: 'Mis. alasan keluar: Pindah, SP 3, atau Berhenti.' } },
  ],
}
