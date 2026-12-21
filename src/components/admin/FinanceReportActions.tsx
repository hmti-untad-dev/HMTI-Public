'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type Body = { doc?: { id: number }; errors?: { message?: string }[] } | null

async function post(url: string, data: unknown): Promise<{ id?: number; error?: string }> {
  try {
    const res = await fetch(url, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
    const body = (await res.json().catch(() => null)) as Body
    return body?.doc ? { id: body.doc.id } : { error: body?.errors?.[0]?.message ?? 'Belum tersimpan. Coba lagi.' }
  } catch {
    return { error: 'Tidak bisa terhubung ke server. Periksa koneksi, lalu coba lagi.' }
  }
}

export function FinanceReportCreate({ options }: { options: { year: number; quarter: number; label: string }[] }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pick, setPick] = useState(0)
  if (!options.length) return <p>Semua triwulan yang sudah selesai sudah punya laporan.</p>
  return (
    <form
      className="hm-aksi"
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        setError(null)
        const { year, quarter } = options[pick]
        const r = await post('/api/finance-reports?depth=0', { year, quarter: String(quarter) })
        if (r.id) return router.push(`/admin/collections/finance-reports/${r.id}`)
        setError(r.error ?? null)
        setBusy(false)
      }}
    >
      <label htmlFor="hm-triwulan">Laporan untuk bulan apa?</label>
      <select id="hm-triwulan" className="hm-lapor__pick" value={pick} onChange={(e) => setPick(Number(e.target.value))}>
        {options.map((o, i) => (
          <option key={o.label} value={i}>
            {o.label}
          </option>
        ))}
      </select>
      <p className="hm-dim">Angkanya dihitung dari Buku kas. Laporan belum tampil di situs sebelum diterbitkan.</p>
      <div className="hm-aksi__row">
        <button type="submit" className="hm-btn" disabled={busy}>
          {busy ? 'Menghitung…' : 'Buat laporan'}
        </button>
      </div>
      {error && (
        <p className="hm-aksi__error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

type Props = { id: number; published: boolean; stale: boolean; checked: boolean; canCheck: boolean; treasurer: boolean }
type Action = 'periksa' | 'hitung' | 'terbit' | 'tarik'
const DONE: Record<Action, string> = { periksa: 'Laporan ditandai sudah diperiksa.', hitung: 'Angka laporan sudah dihitung ulang.', terbit: 'Laporan sudah tampil di situs.', tarik: 'Laporan sudah ditarik dari situs.' }

export function FinanceReportActions({ id, published, stale, checked, canCheck, treasurer }: Props) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState<Action | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function run(aksi: Action) {
    setBusy(true)
    setError(null)
    const r = await post(`/api/finance-reports/${id}/aksi`, { aksi })
    if (r.id) {
      toast.success(DONE[aksi])
      setConfirm(null)
      router.refresh()
    } else setError(r.error ?? null)
    setBusy(false)
  }

  if (!canCheck && !treasurer) return null
  const question =
    confirm === 'terbit'
      ? `Tampilkan laporan ini di situs? Semua orang bisa membacanya.${checked ? '' : ' Di situs akan tertulis belum diperiksa BPO.'}`
      : confirm === 'periksa'
        ? 'Tandai sudah diperiksa? Namamu tercatat di admin, dan di situs hanya tertulis "Sudah diperiksa BPO".'
        : 'Tarik laporan ini dari situs?'
  return (
    <div className="hm-aksi hm-lapor__acts">
      {confirm ? (
        <>
          <p className="hm-aksi__ask" role="status">
            {question}
          </p>
          <div className="hm-aksi__row">
            <button type="button" className="hm-btn" disabled={busy} onClick={() => run(confirm)}>
              {busy ? 'Menyimpan…' : confirm === 'terbit' ? 'Ya, terbitkan' : confirm === 'periksa' ? 'Ya, sudah diperiksa' : 'Ya, tarik'}
            </button>
            <button type="button" className="hm-btn hm-btn--ghost" disabled={busy} onClick={() => setConfirm(null)}>
              Tidak jadi
            </button>
          </div>
        </>
      ) : (
        <div className="hm-aksi__row">
          {canCheck && (
            <button type="button" className="hm-btn" onClick={() => setConfirm('periksa')}>
              Tandai sudah diperiksa
            </button>
          )}
          {treasurer && !published && stale && (
            <button type="button" className="hm-btn" disabled={busy} onClick={() => run('hitung')}>
              Hitung ulang
            </button>
          )}
          {treasurer && !published && !stale && (
            <button type="button" className={canCheck ? 'hm-btn hm-btn--ghost' : 'hm-btn'} onClick={() => setConfirm('terbit')}>
              Terbitkan di situs
            </button>
          )}
          {treasurer && published && (
            <button type="button" className="hm-btn hm-btn--ghost" onClick={() => setConfirm('tarik')}>
              Tarik dari situs
            </button>
          )}
        </div>
      )}
      {error && (
        <p className="hm-aksi__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
