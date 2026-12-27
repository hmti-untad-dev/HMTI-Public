/**
 * Gerbang panel admin (dipakai src/proxy.ts). Bila ADMIN_GATE_PATH diisi, /admin tampak seperti halaman yang tidak ada
 * sampai browser itu membuka alamat rahasianya sekali. Ini lapisan tambahan supaya halaman login tidak ditemukan
 * bot, BUKAN pengganti password: API Payload tetap ada dan tetap dijaga login serta hak akses.
 */
export const GATE_COOKIE = 'hm_gate'
export const GATE_MAX_AGE = 60 * 60 * 24 * 30

/** Alamat gerbang yang layak: satu ruas, minimal 8 karakter, bukan /admin atau /api. Selain itu null (gerbang mati). */
export function normalizeGate(raw: string | undefined | null): string | null {
  const path = `/${(raw ?? '').trim().replace(/^\/+|\/+$/g, '')}`
  if (!/^\/[A-Za-z0-9_-]{8,}$/.test(path) || /^\/(admin|api)/i.test(path)) return null
  return path
}

export function gateDecision(pathname: string, gate: string | null, hasPass: boolean): 'open' | 'hide' | 'pass' {
  if (!gate) return 'pass'
  let path = pathname
  try {
    // Router mendekode alamat, jadi /%61dmin juga harus dikenali sebagai /admin.
    path = decodeURIComponent(pathname)
  } catch {
    // Alamat rusak: biarkan router yang menolak.
  }
  if (path.replace(/\/+$/, '') === gate) return 'open'
  return !hasPass && /^\/admin(\/|$)/i.test(path) ? 'hide' : 'pass'
}

/** Isi cookie: hash dari alamat dan PAYLOAD_SECRET, jadi tidak bisa ditebak dan batal sendiri bila alamat diganti. */
export async function gateToken(gate: string, secret: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${gate}|${secret}`))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
