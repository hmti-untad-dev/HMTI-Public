import type { CollectionConfig } from 'payload'
import { ROLES, hasRole, isStaff } from '../access'

const ROLE_LABELS: Record<(typeof ROLES)[number], string> = {
  superadmin: 'Superadmin: semua menu, termasuk akun dan log',
  humas: 'Humas: berita, galeri, kegiatan',
  sekretaris: 'Sekretaris: kepengurusan dan surat',
  inventaris: 'Inventaris: barang dan peminjaman',
  bisnis: 'Bisnis: layanan jasa',
}

export const Users: CollectionConfig = {
  slug: 'users',
  typescript: { interface: 'User' },
  labels: { singular: 'Admin', plural: 'Admin' },
  auth: true,
  admin: { useAsTitle: 'email', group: 'Sistem', defaultColumns: ['name', 'email', 'roles'] },
  access: {
    read: isStaff,
    create: hasRole(),
    update: hasRole(),
    delete: hasRole(),
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nama', admin: { description: 'Nama ini muncul di sapaan dasbor dan Log Aktivitas.' } },
    {
      name: 'roles',
      type: 'select',
      label: 'Role',
      hasMany: true,
      required: true,
      defaultValue: ['humas'],
      options: ROLES.map((role) => ({ label: ROLE_LABELS[role], value: role })),
      admin: {
        description: 'Menentukan menu yang bisa dibuka. Satu akun boleh punya lebih dari satu role.',
      },
    },
  ],
}
