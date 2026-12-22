import type { CollectionConfig, TextFieldValidation } from 'payload'
import { hasRole, publishedOrStaff, staffOnlyField } from '../access'
import { INSTAGRAM_URL_ERROR, isInstagramUrl, RESEARCH_CATEGORIES, RESEARCH_KINDS } from '../lib/research'
import { tidySlug } from '../lib/slug'
import { text } from 'payload/shared'
import { researchSlugError } from '../lib/works'

/** Validasi bawaan (wajib, unik) tetap jalan; slug "karya" ditolak karena dipakai /riset/karya. */
const slugValidate: TextFieldValidation = (value, args) => {
  const own = researchSlugError(value)
  return own === true ? text(value, args) : own
}

/** Publikasi hasil riset, temuan, dan artikel keilmuan dari Rinoya, Humas, dan Intelektual. */
export const Researches: CollectionConfig = {
  slug: 'researches',
  typescript: { interface: 'Research' },
  labels: { singular: 'Hasil Riset', plural: 'Hasil Riset' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'kind', 'category', 'publishedAt', '_status'], group: 'Konten' },
  versions: { drafts: true },
  access: {
    read: publishedOrStaff,
    create: hasRole('humas', 'sekretaris'),
    update: hasRole('humas', 'sekretaris'),
    delete: hasRole('humas', 'sekretaris'),
  },
  fields: [
    { name: 'title', type: 'text', label: 'Judul', required: true },
    { name: 'slug', type: 'text', label: 'Slug', required: true, unique: true, index: true, validate: slugValidate, hooks: { beforeValidate: [tidySlug] }, admin: { description: 'Alamat halaman di situs, mis. "mimbar-akbar". Spasi dan huruf besar dirapikan otomatis.' } },
    {
      name: 'kind',
      type: 'select',
      label: 'Jenis',
      required: true,
      defaultValue: 'riset-dasar',
      options: [...RESEARCH_KINDS],
    },
    { name: 'category', type: 'select', label: 'Kategori', options: [...RESEARCH_CATEGORIES], admin: { description: 'Dipakai untuk filter di halaman Riset. Tanpa kategori, riset hanya muncul di "Semua".' } },
    { name: 'department', type: 'relationship', relationTo: 'departments', label: 'Departemen penyusun', index: true },
    { name: 'authors', type: 'text', label: 'Peneliti', admin: { description: 'Nama saja, pisahkan dengan koma. Jangan isi NIM, email, atau nomor HP.' } },
    { name: 'summary', type: 'textarea', label: 'Ringkasan', required: true, maxLength: 400, admin: { description: 'Maksimal 2 kalimat. Tampil di kartu dan di awal halaman riset.' } },
    { name: 'cover', type: 'upload', relationTo: 'media', label: 'Gambar sampul' },
    { name: 'content', type: 'richText', label: 'Isi', admin: { description: 'Susun dengan Heading 2: Latar Belakang, Temuan Utama, Analisis, Referensi. Bagian yang belum ada jangan ditulis; catat di "Catatan internal".' } },
    { name: 'file', type: 'upload', relationTo: 'media', label: 'Berkas lengkap (PDF, opsional)' },
    { name: 'externalUrl', type: 'text', label: 'Tautan luar (jurnal, repositori; opsional)' },
    {
      name: 'instagramUrl',
      type: 'text',
      label: 'Tautan Instagram (opsional)',
      validate: (value: unknown) => !value || isInstagramUrl(value) || INSTAGRAM_URL_ERROR,
    },
    { name: 'tags', type: 'text', label: 'Kata kunci', admin: { description: 'Pisahkan dengan koma.' } },
    { name: 'publishedAt', type: 'date', label: 'Tanggal riset', admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' } } },
    {
      name: 'datePrecision',
      type: 'select',
      label: 'Tanggal yang ditampilkan',
      defaultValue: 'hari',
      options: [
        { label: 'Lengkap (13 Oktober 2026)', value: 'hari' },
        { label: 'Bulan dan tahun (Oktober 2026)', value: 'bulan' },
        { label: 'Tahun saja (2026)', value: 'tahun' },
      ],
      admin: { description: 'Pilih bulan atau tahun bila tanggal pastinya tidak diketahui. Tahunnya dipakai untuk filter di halaman Riset.' },
    },
    {
      name: 'note',
      type: 'textarea',
      label: 'Catatan internal (TODO)',
      access: { read: staffOnlyField },
      admin: { position: 'sidebar', description: 'Bagian yang belum lengkap dari dokumen aslinya. Tidak pernah tampil di situs.' },
    },
  ],
}
