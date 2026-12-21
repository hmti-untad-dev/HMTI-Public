import { APIError, type CollectionConfig } from 'payload'
import { FINANCE_ROLES, hasRole } from '../access'

const wholeRupiah = (v: unknown) => (Number.isSafeInteger(v) && (v as number) >= 0 ? true : 'Isi angka bulat tanpa titik atau koma, mis. 1500000.')

/** Tempat uang disimpan (tunai, rekening, dompet digital). Saldo pembuka dikunci setelah ada transaksi yang tercatat. */
export const CashAccounts: CollectionConfig = {
  slug: 'cash-accounts',
  typescript: { interface: 'CashAccount' },
  labels: { singular: 'Kas', plural: 'Daftar kas' },
  disableDuplicate: true,
  disableBulkEdit: true,
  admin: { group: 'Keuangan', useAsTitle: 'name', defaultColumns: ['name', 'kind', 'balance', 'openingBalance', 'active'] },
  access: {
    read: hasRole(...FINANCE_ROLES),
    create: hasRole('bendahara'),
    update: hasRole('bendahara'),
    delete: () => false,
  },
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
        if (operation !== 'update' || data.openingBalance === undefined || data.openingBalance === originalDoc?.openingBalance) return data
        const used = await req.payload.count({
          collection: 'finance-transactions',
          where: { and: [{ status: { equals: 'tercatat' } }, { or: [{ account: { equals: originalDoc.id } }, { toAccount: { equals: originalDoc.id } }] }] },
          req,
        })
        if (used.totalDocs) throw new APIError('Saldo awal tidak bisa diubah karena kas ini sudah punya transaksi yang tercatat. Catat selisihnya sebagai transaksi koreksi.', 400, null, true)
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nama kas', required: true, unique: true, admin: { description: 'Mis. "Kas tunai" atau "Rekening BRI". Jangan tulis nomor rekening lengkap.' } },
    {
      name: 'kind',
      type: 'select',
      label: 'Jenis',
      required: true,
      defaultValue: 'tunai',
      admin: { isClearable: false },
      options: [
        { label: 'Tunai', value: 'tunai' },
        { label: 'Rekening bank', value: 'bank' },
        { label: 'Dompet digital', value: 'digital' },
      ],
    },
    {
      name: 'openingBalance',
      type: 'number',
      label: 'Saldo awal (Rp)',
      required: true,
      defaultValue: 0,
      validate: wholeRupiah,
      admin: {
        description: 'Uang yang sudah ada saat mulai memakai buku kas ini. Bukan pemasukan.',
        components: { Cell: '/components/admin/Rupiah#RupiahCell', Field: '/components/admin/RupiahInput#RupiahField' },
      },
    },
    { name: 'balance', type: 'ui', label: 'Saldo sekarang', admin: { components: { Cell: '/components/admin/FinanceCells#BalanceCell' } } },
    {
      name: 'active',
      type: 'checkbox',
      label: 'Masih dipakai',
      defaultValue: true,
      admin: { description: 'Hapus centangnya bila kas ini sudah ditutup. Riwayatnya tetap ada.', components: { Cell: '/components/admin/FinanceCells#ActiveCell' } },
    },
  ],
}
