'use client'

import { toast, useDocumentTitle } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { checkForm, type FormErrors, type FormReceipt, type FormValues, toPayload } from '@/lib/finance-form'
import { rupiah } from '@/lib/finance'
import { EXPENSE_TYPES, INCOME_SOURCES, usesBudget } from '@/lib/finance-options'

import { RupiahInput } from './RupiahInput'

type Option = { value: string; label: string }
type BudgetOption = Option & { department: string; left: number | null; edition: string }
type Props = {
  id: number | null
  updatedAt: string | null
  today: string
  accounts: Option[]
  editions: Option[]
  budgets: BudgetOption[]
  periods: Option[]
  initial: FormValues
}
/** Bukti di layar. Yang baru dipilih punya `file` sampai berhasil diunggah, lalu menyimpan `id`-nya. */
type Receipt = Omit<FormReceipt, 'id'> & { key: string; id?: number; file?: File }

const LIST = '/admin/collections/finance-transactions'
const ACCEPT = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
const MAX_MB = 10
const TYPES = [
  { value: 'masuk', label: 'Masuk' },
  { value: 'keluar', label: 'Keluar' },
  { value: 'pindah', label: 'Pindah' },
] as const
const EXAMPLE = { masuk: 'Sponsor Dies Natalis', keluar: 'Cetak spanduk Dies Natalis', pindah: 'Setor kas tunai ke bank' }
const ORDER: (keyof FormValues)[] = ['amount', 'receipts', 'description', 'expenseType', 'source', 'date', 'account', 'toAccount']

/** Foto HP bisa berukuran belasan MB dan menyimpan lokasi. Diperkecil ke sisi terpanjang 2200px; metadata ikut hilang. */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) return file
  try {
    const img = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, 2200 / Math.max(img.width, img.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.width * scale)
    canvas.height = Math.round(img.height * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.85))
    return blob ? new File([blob], `${file.name.replace(/\.\w+$/, '') || 'nota'}.jpg`, { type: 'image/jpeg' }) : file
  } catch {
    return file
  }
}

type ApiBody = { doc?: { id: number }; docs?: { id: number }[]; errors?: { message?: string; data?: { errors?: { path?: string; message?: string }[] } }[] } | null

export function FinanceForm({ id, updatedAt, today, accounts, editions, budgets, periods, initial }: Props) {
  const router = useRouter()
  const { setDocumentTitle, title } = useDocumentTitle()
  const [v, setV] = useState(initial)
  const [receipts, setReceipts] = useState<Receipt[]>(() => initial.receipts.map((r) => ({ ...r, key: `lama-${r.id}` })))
  const [errors, setErrors] = useState<FormErrors>({})
  const [failure, setFailure] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const previews = useRef<string[]>([])

  // Payload memasang "[Tanpa Judul]" pada saat yang sama dengan efek ini, jadi judul kita dipasang sesudahnya.
  const heading = initial.corrects ? 'Koreksi transaksi' : 'Catat transaksi'
  useEffect(() => {
    if (id || title === heading) return
    const timer = setTimeout(() => setDocumentTitle(heading))
    return () => clearTimeout(timer)
  }, [id, title, heading, setDocumentTitle])
  useEffect(() => {
    const urls = previews.current
    return () => urls.forEach((u) => URL.revokeObjectURL(u))
  }, [])
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setV((old) => ({ ...old, [key]: value }))
    setErrors((old) => ({ ...old, [key]: undefined }))
    setDirty(true)
  }

  /** Memilih pos sekaligus mengisi kegiatan dan jenis belanjanya, selama belum diisi sendiri. */
  function pickBudget(value: string) {
    const b = budgets.find((x) => x.value === value)
    const previous = budgets.find((x) => x.value === v.budget)
    setV((old) => ({
      ...old,
      budget: value,
      edition: !old.edition || old.edition === previous?.edition ? (b?.edition ?? '') : old.edition,
      expenseType: b && old.type === 'keluar' && !old.expenseType ? 'kegiatan' : old.expenseType,
    }))
    setErrors((old) => ({ ...old, expenseType: undefined }))
    setDirty(true)
  }

  function addFiles(list: FileList | null) {
    const picked = [...(list ?? [])]
    const good = picked.filter((f) => ACCEPT.includes(f.type) && (f.type !== 'application/pdf' || f.size <= MAX_MB * 1024 * 1024))
    setErrors((old) => ({ ...old, receipts: good.length < picked.length ? `Pakai foto JPG, PNG, atau WebP, atau PDF sampai ${MAX_MB} MB.` : undefined }))
    if (!good.length) return
    setReceipts((old) => [
      ...old,
      ...good.map((file): Receipt => {
        const image = file.type.startsWith('image/')
        const url = image ? URL.createObjectURL(file) : null
        if (url) previews.current.push(url)
        return { key: crypto.randomUUID(), name: file.name, url, image, file }
      }),
    ])
    setDirty(true)
  }

  function showErrors(found: FormErrors) {
    setErrors(found)
    const first = ORDER.find((k) => found[k])
    if (first) requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`#kas-${first}`)?.focus())
  }

  async function submit() {
    const found = checkForm(v, today)
    setFailure(null)
    if (Object.keys(found).length) return showErrors(found)

    try {
      // Berkas tidak bisa dihapus dari server, jadi yang sudah terunggah diingat supaya percobaan ulang tidak menggandakannya.
      const ids: number[] = []
      const total = receipts.filter((r) => !r.id).length
      let n = 0
      for (const r of receipts) {
        if (r.id) {
          ids.push(r.id)
          continue
        }
        setBusy(total > 1 ? `Mengunggah nota ${++n} dari ${total}…` : 'Mengunggah nota…')
        const body = new FormData()
        body.append('file', await shrink(r.file!))
        body.append('_payload', JSON.stringify({ kind: 'bukti', label: `Nota ${v.description.trim()}`.slice(0, 120) }))
        const res = await fetch('/api/finance-files?depth=0', { method: 'POST', credentials: 'include', body })
        const json = (await res.json().catch(() => null)) as ApiBody
        if (!json?.doc) throw new Error(json?.errors?.[0]?.message ?? 'Nota gagal diunggah. Coba lagi.')
        const newId = json.doc.id
        ids.push(newId)
        setReceipts((old) => old.map((x) => (x.key === r.key ? { ...x, id: newId } : x)))
      }

      setBusy('Menyimpan…')
      // Saat mengubah draf, disaring dengan updatedAt supaya tidak menimpa perubahan dari tab lain.
      const url = id
        ? `/api/finance-transactions?${new URLSearchParams({ 'where[id][equals]': String(id), 'where[updatedAt][equals]': updatedAt ?? '', depth: '0' })}`
        : '/api/finance-transactions?depth=0'
      const res = await fetch(url, {
        method: id ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(toPayload(v, ids)),
      })
      const json = (await res.json().catch(() => null)) as ApiBody
      const saved = json?.doc?.id ?? json?.docs?.[0]?.id
      if (!saved) {
        const fields = (json?.errors?.[0]?.data?.errors ?? []).filter((e) => ORDER.includes(e.path as keyof FormValues))
        if (fields.length) showErrors(Object.fromEntries(fields.map((e) => [e.path, e.message])))
        throw new Error(json?.errors?.[0]?.message ?? (id && res.ok ? 'Draf ini baru saja berubah di tempat lain. Muat ulang halaman sebelum mengubahnya.' : 'Belum tersimpan. Coba lagi.'))
      }
      setDirty(false)
      toast.success('Draf tersimpan. Cocokkan dengan notanya.')
      router.push(`${LIST}/${saved}`)
      router.refresh()
    } catch (e) {
      setFailure(e instanceof TypeError ? 'Tidak bisa terhubung ke server. Isianmu masih ada; periksa koneksi, lalu coba lagi.' : (e as Error).message)
      setBusy(null)
    }
  }

  if (accounts.length === 0) {
    return (
      <div className="hm-catat">
        <p>Buat dulu kas tempat uangnya disimpan, misalnya Kas tunai, beserta saldo awalnya.</p>
        <p className="hm-catat__save" style={{ marginTop: 16 }}>
          <a className="hm-btn" href="/admin/collections/cash-accounts/create">
            Buat kas pertama
          </a>
        </p>
      </div>
    )
  }

  const budget = budgets.find((b) => b.value === v.budget)
  const over = v.type === 'keluar' && budget && budget.left !== null ? Number(v.amount || 0) - budget.left : 0
  const departments = [...new Set(budgets.map((b) => b.department))]

  const a11y = (key: keyof FormValues) => ({ id: `kas-${key}`, 'aria-invalid': errors[key] ? true : undefined, 'aria-describedby': errors[key] ? `kas-${key}-error` : undefined })
  const err = (key: keyof FormValues) =>
    errors[key] ? (
      <p className="hm-catat__error" id={`kas-${key}-error`}>
        {errors[key]}
      </p>
    ) : null
  const select = (key: 'account' | 'toAccount' | 'source' | 'expenseType' | 'edition' | 'period', label: string, options: Option[], empty: string) => (
    <div>
      <label htmlFor={`kas-${key}`}>{label}</label>
      <select {...a11y(key)} value={v[key]} onChange={(e) => set(key, e.target.value)}>
        <option value="">{empty}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {err(key)}
    </div>
  )

  return (
    <div className="hm-catat">
      <form
        ref={formRef}
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          if (!busy) void submit()
        }}
      >
        <div className="hm-catat__top">
        {initial.corrects && !id ? <p className="hm-catat__hint">Ini kebalikan dari transaksi yang salah, jadi saldonya kembali seperti semula. Simpan, catat, lalu buat transaksi yang benar.</p> : null}

        <fieldset>
          <legend>Jenis transaksi</legend>
          <div className="hm-catat__types">
            {TYPES.map((t) => (
              <label key={t.value}>
                <input type="radio" name="jenis" value={t.value} checked={v.type === t.value} onChange={() => set('type', t.value)} />
                {t.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="kas-amount">Jumlah</label>
          <RupiahInput {...a11y('amount')} value={v.amount} onDigits={(d) => set('amount', d === '0' ? '' : d)} />
          {err('amount')}
        </div>

        </div>

        <div className="hm-catat__nota" role="group" aria-labelledby="kas-nota">
          <p id="kas-nota" style={{ fontWeight: 600, marginBottom: 6 }}>
            Nota atau kwitansi
          </p>
          {receipts.length > 0 && (
            <ul className="hm-catat__files">
              {receipts.map((r) => (
                <li key={r.key}>
                  {r.image && r.url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- pratinjau lokal atau berkas privat
                    <img src={r.url} alt="" />
                  ) : (
                    <div className="hm-catat__pdf">PDF</div>
                  )}
                  <span>{r.name}</span>
                  <button
                    type="button"
                    aria-label={`Lepas ${r.name}`}
                    onClick={() => {
                      setReceipts((old) => old.filter((x) => x.key !== r.key))
                      setDirty(true)
                    }}
                  >
                    Lepas
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="hm-catat__drop">
            <div>
              <strong>{receipts.length ? 'Tambah nota lain' : 'Foto atau pilih nota'}</strong>
              {receipts.length === 0 && <span className="hm-catat__hint">{v.type === 'pindah' ? 'Tidak wajib untuk pindah kas' : 'Boleh menyusul, tapi wajib sebelum dicatat'}</span>}
            </div>
            <input
              {...a11y('receipts')}
              type="file"
              multiple
              accept={ACCEPT.join(',')}
              aria-label={receipts.length ? 'Tambah nota lain' : 'Foto atau pilih nota'}
              onChange={(e) => {
                addFiles(e.target.files)
                e.target.value = ''
              }}
            />
          </div>
          {err('receipts')}
        </div>

        <div className="hm-catat__rest">
        <div>
          <label htmlFor="kas-description">Untuk apa</label>
          <input {...a11y('description')} type="text" maxLength={200} autoComplete="off" placeholder={EXAMPLE[v.type]} value={v.description} onChange={(e) => set('description', e.target.value)} />
          {err('description')}
        </div>

        {v.type === 'masuk' && select('source', 'Sumber dana', INCOME_SOURCES, 'Pilih')}
        {budgets.length > 0 && usesBudget(v.type, v.source) && (
          <div>
            <label htmlFor="kas-budget">Pos anggaran</label>
            <select id="kas-budget" value={v.budget} aria-describedby={budget ? 'kas-budget-hint' : undefined} onChange={(e) => pickBudget(e.target.value)}>
              <option value="">Di luar anggaran</option>
              {departments.map((d) => (
                <optgroup key={d} label={d}>
                  {budgets
                    .filter((b) => b.department === d)
                    .map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
            {budget && (
              <p className={over > 0 ? 'hm-catat__hint is-over' : 'hm-catat__hint'} id="kas-budget-hint" role="status">
                {budget.left === null ? 'Pos ini tanpa batas angka.' : over > 0 ? `Lewat pagu ${rupiah(over)}. Sisa pagunya ${rupiah(budget.left)}. Masih bisa disimpan.` : `Sisa pagu ${rupiah(budget.left)}.`}
              </p>
            )}
          </div>
        )}
        {v.type === 'masuk' && v.source === 'sisa' && <p className="hm-catat__hint">Sebagai bukti, foto lembar sisa dana yang sudah ditandatangani koordinator.</p>}
        {v.type === 'keluar' && select('expenseType', 'Jenis belanja', EXPENSE_TYPES, 'Pilih')}

        <div className="hm-catat__pair">
          <div>
            <label htmlFor="kas-date">Tanggal</label>
            <input {...a11y('date')} type="date" max={today} value={v.date} onChange={(e) => set('date', e.target.value)} />
            {err('date')}
          </div>
          {select('account', v.type === 'pindah' ? 'Dari kas' : 'Kas', accounts, 'Pilih')}
          {v.type === 'pindah' && select('toAccount', 'Ke kas', accounts, 'Pilih')}
        </div>

        <details open={Boolean(initial.edition || initial.party || initial.note) || undefined}>
          <summary>{v.type === 'pindah' ? 'Kegiatan dan keterangan' : v.type === 'masuk' ? 'Kegiatan, pengirim, dan keterangan' : 'Kegiatan, penerima, dan keterangan'}</summary>
          <div>
            {select('edition', 'Kegiatan', editions, 'Kas umum himpunan')}
            {v.type !== 'pindah' && (
              <div>
                <label htmlFor="kas-party">{v.type === 'masuk' ? 'Dari siapa' : 'Diterima siapa'}</label>
                <input {...a11y('party')} type="text" maxLength={120} autoComplete="off" value={v.party} onChange={(e) => set('party', e.target.value)} />
              </div>
            )}
            <div>
              <label htmlFor="kas-note">Keterangan</label>
              <textarea {...a11y('note')} rows={3} value={v.note} onChange={(e) => set('note', e.target.value)} />
            </div>
            {select('period', 'Periode kepengurusan', periods, 'Periode aktif')}
          </div>
        </details>

        {failure && (
          <p className="hm-catat__error" role="alert">
            {failure}
          </p>
        )}
        <div className="hm-catat__save">
          <button type="submit" className="hm-btn" disabled={Boolean(busy)}>
            {busy ?? 'Simpan dan cek'}
          </button>
          <a href={id ? `${LIST}/${id}` : LIST}>{id ? 'Kembali tanpa menyimpan' : 'Batal'}</a>
        </div>
        <p className="hm-catat__hint">Belum masuk buku kas. Setelah disimpan, kamu cocokkan dulu dengan notanya.</p>
        </div>
      </form>
    </div>
  )
}
