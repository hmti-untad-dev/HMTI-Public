import type { CollectionConfig } from 'payload'
import { hasRole } from '../access'
import { AUDIT_SLUG } from '../lib/audit'

/**
 * Log aktivitas admin (diisi otomatis oleh lib/audit.ts). Hanya bisa dibaca superadmin dan tidak bisa
 * dibuat, diubah, atau dihapus lewat admin maupun API, supaya catatannya bisa dipercaya.
 */
export const AdminLogs: CollectionConfig = {
  slug: AUDIT_SLUG,
  typescript: { interface: 'AdminLog' },
  labels: { singular: 'Log Aktivitas', plural: 'Log Aktivitas' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['createdAt', 'userLabel', 'action', 'entityLabel', 'title', 'changes'],
    group: 'Sistem',
    listSearchableFields: ['title', 'userLabel', 'entityLabel', 'changes'],
    pagination: { defaultLimit: 50 },
  },
  defaultSort: '-createdAt',
  access: {
    read: hasRole(),
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', label: 'Admin', index: true },
    { name: 'userLabel', type: 'text', label: 'Oleh' },
    {
      name: 'action',
      type: 'select',
      label: 'Aksi',
      index: true,
      options: [
        { label: 'Membuat', value: 'buat' },
        { label: 'Mengubah', value: 'ubah' },
        { label: 'Menghapus', value: 'hapus' },
        { label: 'Masuk', value: 'masuk' },
      ],
    },
    { name: 'entity', type: 'text', label: 'Koleksi (slug)', index: true, admin: { hidden: true } },
    { name: 'entityLabel', type: 'text', label: 'Bagian' },
    { name: 'docId', type: 'text', label: 'ID entri' },
    { name: 'title', type: 'text', label: 'Entri' },
    { name: 'changes', type: 'text', label: 'Kolom yang berubah' },
  ],
}
