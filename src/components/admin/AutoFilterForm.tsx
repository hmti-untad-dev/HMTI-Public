'use client'

/** Form saringan GET yang langsung terkirim saat pilihan diganti. Kotak cari tetap dikirim dengan Enter atau tombol. */
export function AutoFilterForm(props: React.ComponentProps<'form'>) {
  return (
    <form
      {...props}
      onChange={(e) => {
        if (e.target instanceof HTMLSelectElement) e.currentTarget.requestSubmit()
      }}
      // Isian kosong tidak perlu ikut di alamat.
      onSubmit={(e) => {
        const empty = [...e.currentTarget.elements].filter((el): el is HTMLInputElement | HTMLSelectElement => (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) && !el.value)
        for (const el of empty) el.disabled = true
        // Dinyalakan lagi, supaya tetap bisa dipakai saat kembali dengan tombol Back.
        setTimeout(() => empty.forEach((el) => (el.disabled = false)))
      }}
    />
  )
}
