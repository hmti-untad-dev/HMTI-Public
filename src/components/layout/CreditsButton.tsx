'use client'

import { useCallback, useState } from 'react'

import { SecretCredits } from '../mascot/SecretCredits'

/** Tombol di baris bawah footer yang membuka kredit pembuat situs (jendela yang sama dengan rahasia Teemo). */
export function CreditsButton() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 w-fit cursor-pointer items-center border border-line px-4 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-link"
      >
        Kredit situs
      </button>
      {open && <SecretCredits onClose={close} closing="Terima kasih sudah berkunjung." />}
    </>
  )
}
