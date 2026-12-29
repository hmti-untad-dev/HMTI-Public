/** Penjelasan pemakaian data di bawah setiap formulir publik. Ubah bila cara pengurus memakai datanya berubah. */
export function PrivacyNote({ className = '' }: { className?: string }) {
  return (
    <p className={`text-xs text-ink-muted ${className}`}>
      Data yang kamu isi hanya dipakai pengurus HMTI UNTAD untuk menanggapi pesan atau permintaanmu, dan tidak ditampilkan di situs.
    </p>
  )
}
