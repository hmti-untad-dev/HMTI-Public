import type { CollectionConfig } from 'payload'
import { FINANCE_ROLES, hasRole } from '../access'
import { dataPath } from '../lib/data-dir'

export const RECEIPT_MIME = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
const EXCEL_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

/**
 * Bukti transaksi (nota, kwitansi, struk) dan arsip Excel lama. Berkas disimpan di folder /keuangan (di luar public/,
 * tidak ikut repo). Berkas tidak bisa diganti atau dihapus, supaya bukti transaksi yang sudah tercatat tetap utuh;
 * bila salah unggah, unggah berkas baru lalu pilih yang baru di transaksinya.
 */
export const FinanceFiles: CollectionConfig = {
  slug: 'finance-files',
  typescript: { interface: 'FinanceFile' },
  labels: { singular: 'Bukti', plural: 'Bukti dan arsip' },
  disableDuplicate: true,
  disableBulkEdit: true,
  admin: { group: 'Keuangan', useAsTitle: 'label', defaultColumns: ['label', 'kind', 'createdAt'], listSearchableFields: ['label', 'filename'] },
  access: {
    read: hasRole(...FINANCE_ROLES),
    create: hasRole('bendahara'),
    update: () => false,
    delete: () => false,
  },
  upload: { staticDir: dataPath('keuangan'), pasteURL: false, mimeTypes: [...RECEIPT_MIME, EXCEL_MIME] },
  fields: [
    {
      name: 'kind',
      type: 'select',
      label: 'Jenis',
      required: true,
      defaultValue: 'bukti',
      admin: { isClearable: false },
      options: [
        { label: 'Bukti transaksi', value: 'bukti' },
        { label: 'Arsip Excel atau laporan', value: 'arsip' },
      ],
    },
    { name: 'label', type: 'text', label: 'Keterangan', admin: { components: { Cell: '/components/admin/FinanceCells#FileCell' }, description: 'Mis. "Nota cetak spanduk" atau "Buku kas 2025".' } },
  ],
}
