'use client'

import { useEffect } from 'react'

/** Membuka form begitu halaman dimuat. `replace` supaya tombol kembali tidak memantul lagi ke form. */
export function OpenForm({ url }: { url: string }) {
  useEffect(() => {
    window.location.replace(url)
  }, [url])
  return null
}
