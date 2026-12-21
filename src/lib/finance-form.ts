import { usesBudget } from './finance-options'

/** Bentuk isian formulir transaksi, dipakai bersama oleh server (isian awal) dan browser. Pilihan disimpan sebagai teks id. */
export type FormReceipt = { id: number; name: string; url: string | null; image: boolean }
export type FormValues = {
  type: 'masuk' | 'keluar' | 'pindah'
  amount: string
  date: string
  description: string
  account: string
  toAccount: string
  source: string
  expenseType: string
  party: string
  budget: string
  edition: string
  period: string
  note: string
  corrects: number | null
  receipts: FormReceipt[]
}

export const EMPTY_FORM: FormValues = {
  type: 'keluar',
  amount: '',
  date: '',
  description: '',
  account: '',
  toAccount: '',
  source: '',
  expenseType: '',
  party: '',
  budget: '',
  edition: '',
  period: '',
  note: '',
  corrects: null,
  receipts: [],
}

export type FormErrors = Partial<Record<keyof FormValues, string>>

/** Pemeriksaan cepat di browser. Server tetap memeriksa ulang semuanya. */
export function checkForm(v: FormValues, today: string): FormErrors {
  const e: FormErrors = {}
  const amount = Number(v.amount)
  if (!v.amount || !Number.isSafeInteger(amount) || amount <= 0) e.amount = 'Isi jumlahnya, lebih dari 0.'
  if (!v.description.trim()) e.description = 'Tulis singkat uang ini untuk apa.'
  if (v.type === 'keluar' && !v.expenseType) e.expenseType = 'Pilih jenis belanja.'
  if (v.type === 'masuk' && !v.source) e.source = 'Pilih sumber dana.'
  if (!v.date) e.date = 'Pilih tanggal.'
  else if (v.date > today) e.date = 'Tanggal tidak boleh di masa depan.'
  if (!v.account) e.account = 'Pilih kas.'
  if (v.type === 'pindah') {
    if (!v.toAccount) e.toAccount = 'Pilih kas tujuan.'
    else if (v.toAccount === v.account) e.toAccount = 'Kas tujuan harus berbeda dari kas asal.'
  }
  return e
}

/** Nilai formulir menjadi data API. Kolom yang tidak berlaku untuk jenisnya dikirim kosong. */
export function toPayload(v: FormValues, receipts: number[]) {
  const rel = (id: string) => (id ? Number(id) : null)
  return {
    type: v.type,
    amount: Number(v.amount),
    // Tengah hari WITA, supaya tanggalnya tidak bergeser di zona waktu mana pun.
    date: `${v.date}T12:00:00.000+08:00`,
    description: v.description.trim(),
    account: rel(v.account),
    toAccount: v.type === 'pindah' ? rel(v.toAccount) : null,
    source: v.type === 'masuk' ? v.source : null,
    expenseType: v.type === 'keluar' ? v.expenseType : null,
    party: v.type === 'pindah' ? null : v.party.trim() || null,
    budget: usesBudget(v.type, v.source) ? rel(v.budget) : null,
    edition: rel(v.edition),
    period: rel(v.period),
    note: v.note.trim() || null,
    corrects: v.corrects,
    receipts,
  }
}
