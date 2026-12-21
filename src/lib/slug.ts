import type { FieldHook } from 'payload'

/** "Tidak Tercatat Kapan" → "tidak-tercatat-kapan". */
export const toSlug = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Slug menjadi alamat halaman; spasi atau huruf besar membuat halamannya 404, jadi dirapikan saat disimpan. */
export const tidySlug: FieldHook = ({ value }) => (typeof value === 'string' ? toSlug(value) : value)
