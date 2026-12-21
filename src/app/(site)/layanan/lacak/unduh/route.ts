import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { dataPath } from '@/lib/data-dir'
import { findRequest, isTrackable, resultFileOf } from '@/lib/lacak'

/**
 * Unduhan surat balasan untuk pemohon. Koleksi letters tertutup untuk publik, jadi berkas hanya keluar dari sini
 * dan hanya bila kode + email cocok serta permintaannya sudah Selesai. POST supaya email tidak masuk alamat atau log.
 */
export async function POST(request: Request) {
  const missing = () => new Response('Surat tidak ditemukan. Cek lagi kode dan email di halaman Lacak.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } })
  const form = await request.formData().catch(() => null)
  const code = String(form?.get('code') ?? '').trim().toUpperCase()
  const email = String(form?.get('email') ?? '').trim().toLowerCase()
  if (!isTrackable(code, email)) return missing()

  const doc = await findRequest(code, email)
  const file = doc && resultFileOf(doc)
  if (!file?.filename) return missing()
  const data = await readFile(dataPath('surat', path.basename(file.filename))).catch(() => null)
  if (!data) return missing()

  return new Response(new Uint8Array(data), {
    headers: {
      'content-type': file.mimeType ?? 'application/octet-stream',
      'content-disposition': `attachment; filename="surat-balasan-${code}${path.extname(file.filename)}"`,
      'cache-control': 'private, no-store',
      'x-content-type-options': 'nosniff',
    },
  })
}
