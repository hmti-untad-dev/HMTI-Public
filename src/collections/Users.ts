import { APIError, type Access, type CollectionBeforeOperationHook, type CollectionConfig } from 'payload'
import { ROLES, hasRole, holdsRole, isStaff } from '../access'
import { siteOrigins } from '../lib/site-origins'

const ROLE_LABELS: Record<(typeof ROLES)[number], string> = {
  superadmin: 'Superadmin: semua menu termasuk akun, log, dan keuangan',
  humas: 'Humas: berita, galeri, kegiatan',
  sekretaris: 'Sekretaris: kepengurusan dan surat',
  inventaris: 'Inventaris: barang dan peminjaman',
  bisnis: 'Bisnis: layanan jasa',
  bendahara: 'Bendahara: mengelola buku kas, anggaran, dan laporan keuangan',
  ketua: 'Ketua Umum: melihat keuangan, tidak bisa mengubah',
  pengawas: 'BPO: melihat keuangan dan memeriksa laporannya',
}

const MIN_PASSWORD = 12

/** Berlaku saat membuat akun, mengganti kata sandi, dan mengatur ulang lewat email. Kata sandi lama tidak terpengaruh. */
const checkPassword: CollectionBeforeOperationHook = ({ args, operation }) => {
  if (!['create', 'update', 'updateByID', 'resetPassword'].includes(operation)) return args
  const password = (args as { data?: { password?: unknown } }).data?.password
  if (typeof password !== 'string' || !password) return args
  if (password.length < MIN_PASSWORD) throw new APIError(`Kata sandi minimal ${MIN_PASSWORD} karakter. Coba gabungan beberapa kata yang mudah kamu ingat.`, 400, null, true)
  if (new Set(password).size < 5) throw new APIError('Kata sandi terlalu mudah ditebak. Pakai lebih banyak huruf atau angka yang berbeda.', 400, null, true)
  return args
}

/** Pengurus boleh mengubah akunnya sendiri (nama dan kata sandi); role dikunci di field-nya. */
const selfOrSuperadmin: Access = ({ req }) => {
  if (!req.user) return false
  return holdsRole(req.user) || { id: { equals: req.user.id } }
}

export const Users: CollectionConfig = {
  slug: 'users',
  typescript: { interface: 'User' },
  labels: { singular: 'Admin', plural: 'Admin' },
  auth: {
    // Lima kali salah, akun terkunci 10 menit.
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    cookies: { sameSite: 'Lax', secure: siteOrigins.length > 0 },
  },
  hooks: { beforeOperation: [checkPassword] },
  admin: { useAsTitle: 'email', group: 'Sistem', defaultColumns: ['name', 'email', 'roles'] },
  access: {
    read: isStaff,
    create: hasRole(),
    update: selfOrSuperadmin,
    unlock: hasRole(),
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
      access: { update: ({ req }) => holdsRole(req.user) },
      options: ROLES.map((role) => ({ label: ROLE_LABELS[role], value: role })),
      admin: {
        description: 'Menentukan menu yang bisa dibuka. Satu akun boleh punya lebih dari satu role.',
      },
    },
  ],
}
