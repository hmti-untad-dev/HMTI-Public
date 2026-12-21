'use client'

import { toast } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

type Props = { id: number; updatedAt: string; amount: string; blocked: string | null; editHref: string; next: { href: string; count: number } | null }

/**
 * Tombol pada halaman draf. Catat dan Batalkan punya satu langkah lanjutan di tempat: mencatat tidak bisa ditarik
 * kembali, dan pembatalan butuh alasan.
 */
export function FinanceDraftActions({ id, updatedAt, amount, blocked, editHref, next }: Props) {
  const router = useRouter()
  const [step, setStep] = useState<'pilih' | 'catat' | 'batalkan'>('pilih')
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const focusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (step !== 'pilih') focusRef.current?.focus()
  }, [step])

  const go = (s: typeof step) => {
    setError(null)
    setStep(s)
  }

  async function send(data: { status: 'tercatat' | 'batal'; cancelReason?: string }) {
    setBusy(true)
    setError(null)
    // Menyaring dengan updatedAt: bila isinya berubah setelah halaman ini dibuka (mis. di tab lain), tidak ada yang tersimpan.
    const q = new URLSearchParams({ 'where[id][equals]': String(id), 'where[updatedAt][equals]': updatedAt, depth: '0' })
    try {
      const res = await fetch(`/api/finance-transactions?${q}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data),
      })
      const body = (await res.json().catch(() => null)) as { docs?: unknown[]; errors?: { message?: string }[] } | null
      if (body?.docs?.length) {
        toast.success(data.status === 'tercatat' ? 'Sudah tercatat di buku kas.' : 'Draf dibatalkan.')
        router.refresh()
        return
      }
      setError(body?.errors?.[0]?.message ?? (res.ok ? 'Transaksi ini baru saja berubah. Muat ulang halaman, lalu periksa lagi.' : 'Belum tersimpan. Coba lagi.'))
    } catch {
      setError('Tidak bisa terhubung ke server. Periksa koneksi, lalu coba lagi.')
    }
    setBusy(false)
  }

  return (
    <div className="hm-aksi">
      {blocked && step === 'pilih' && <p className="hm-aksi__blocked">{blocked}</p>}

      {step === 'pilih' && (
        <div className="hm-aksi__row">
          {!blocked && (
            <button type="button" className="hm-btn" onClick={() => go('catat')}>
              Catat ke buku kas
            </button>
          )}
          <a className={blocked ? 'hm-btn' : 'hm-btn hm-btn--ghost'} href={editHref}>
            Ubah
          </a>
          <button type="button" className="hm-aksi__quiet" onClick={() => go('batalkan')}>
            Batalkan draf
          </button>
        </div>
      )}

      {step === 'catat' && (
        <>
          <p className="hm-aksi__ask" tabIndex={-1} ref={(el) => void (focusRef.current = el)}>
            Catat {amount} ke buku kas? Setelah ini isinya terkunci. Kalau ada yang salah, perbaikannya lewat koreksi.
          </p>
          <div className="hm-aksi__row">
            <button type="button" className="hm-btn" disabled={busy} onClick={() => send({ status: 'tercatat' })}>
              {busy ? 'Menyimpan…' : 'Ya, catat'}
            </button>
            <button type="button" className="hm-btn hm-btn--ghost" disabled={busy} onClick={() => go('pilih')}>
              Periksa lagi
            </button>
          </div>
        </>
      )}

      {step === 'batalkan' && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!reason.trim()) setError('Tulis dulu alasannya.')
            else void send({ status: 'batal', cancelReason: reason.trim() })
          }}
        >
          <label htmlFor="hm-alasan">Kenapa dibatalkan?</label>
          <textarea
            id="hm-alasan"
            rows={3}
            maxLength={500}
            value={reason}
            ref={(el) => void (focusRef.current = el)}
            aria-describedby={error ? 'hm-aksi-error' : undefined}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="hm-aksi__row">
            <button type="submit" className="hm-btn" disabled={busy}>
              {busy ? 'Menyimpan…' : 'Batalkan draf'}
            </button>
            <button type="button" className="hm-btn hm-btn--ghost" disabled={busy} onClick={() => go('pilih')}>
              Tidak jadi
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="hm-aksi__error" id="hm-aksi-error" role="alert">
          {error}
        </p>
      )}
      {next && (
        <p className="hm-aksi__next">
          <a href={next.href}>Draf berikutnya</a> ({next.count} lagi)
        </p>
      )}
    </div>
  )
}
