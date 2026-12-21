import { APIError, type CollectionConfig } from 'payload'
import { hasRole, isStaff } from '../access'

/**
 * Pagu tiap kegiatan atau pos, disusun koordinator bersama Bendahara di awal periode. Yang sudah diambil dihitung dari
 * transaksi di Buku kas yang memakai pos ini, jadi tidak disimpan di sini.
 */
export const Budgets: CollectionConfig = {
  slug: 'budgets',
  typescript: { interface: 'Budget' },
  labels: { singular: 'Pos anggaran', plural: 'Anggaran' },
  disableDuplicate: true,
  disableBulkEdit: true,
  admin: {
    group: 'Keuangan',
    useAsTitle: 'name',
    components: { views: { list: { Component: '/components/admin/BudgetListView#BudgetListView' } } },
  },
  defaultSort: 'id',
  access: {
    // Semua pengurus, supaya koordinator bisa memantau pagu departemennya sendiri.
    read: isStaff,
    create: hasRole('bendahara'),
    update: hasRole('bendahara'),
    delete: hasRole('bendahara'),
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (!data) return data
        if (data.flexible) data.amount = null
        if (operation === 'create' && !data.period) {
          const { docs } = await req.payload.find({ collection: 'periods', where: { status: { equals: 'active' } }, limit: 1, depth: 0, req })
          data.period = docs[0]?.id ?? null
        }
        return data
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const used = await req.payload.count({ collection: 'finance-transactions', where: { budget: { equals: id } }, req })
        if (used.totalDocs) throw new APIError('Pos ini sudah dipakai di Buku kas, jadi tidak bisa dihapus.', 400, null, true)
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Kegiatan atau pos', required: true, maxLength: 120, admin: { description: 'Mis. "Latihan Kepemimpinan".' } },
    { name: 'department', type: 'relationship', relationTo: 'departments', label: 'Departemen', required: true, index: true, admin: { allowCreate: false, allowEdit: false } },
    {
      name: 'amount',
      type: 'number',
      label: 'Pagu (Rp)',
      validate: (v: unknown, { data }: { data: { flexible?: boolean | null } }) =>
        data?.flexible || (Number.isSafeInteger(v) && (v as number) > 0) ? true : 'Isi angka bulat lebih dari 0, tanpa titik atau koma. Mis. 500000.',
      admin: {
        description: 'Batas dana yang sudah disetujui untuk dikeluarkan.',
        condition: (d) => !d?.flexible,
        components: { Field: '/components/admin/RupiahInput#RupiahField' },
      },
    },
    { name: 'flexible', type: 'checkbox', label: 'Tanpa batas angka', defaultValue: false, admin: { description: 'Untuk pos yang disesuaikan dengan kebutuhan, seperti Kesekretariatan.' } },
    { name: 'edition', type: 'relationship', relationTo: 'editions', label: 'Kegiatan di situs', admin: { allowCreate: false, allowEdit: false, description: 'Opsional. Bila diisi, kolom Kegiatan di Buku kas ikut terisi saat pos ini dipilih.' } },
    { name: 'agreedOn', type: 'date', label: 'Tanggal disetujui', admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } } },
    { name: 'note', type: 'textarea', label: 'Keterangan' },
    { name: 'period', type: 'relationship', relationTo: 'periods', label: 'Periode', required: true, index: true, admin: { position: 'sidebar', allowCreate: false, allowEdit: false, description: 'Kosong = periode aktif.' }, validate: (v: unknown) => (v ? true : 'Pilih periode.') },
  ],
}
