import { appendFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import { GATE_COOKIE, GATE_MAX_AGE, gateDecision, gateToken, normalizeGate } from '@/lib/admin-gate'

/**
 * Bagian SHARE_PREVIEW: hanya aktif saat situs lokal dibagikan ke publik (mis. lewat Cloudflare Tunnel) dengan SHARE_PREVIEW=1.
 * Gerbang admin (ADMIN_GATE_PATH) dan Markdown untuk agen AI berlaku terpisah dari itu, lihat fungsi proxy di bawah.
 *
 * 1. Pengaman: permintaan dari luar (bukan localhost, atau datang lewat Cloudflare) tidak boleh membuka panel admin
 *    maupun REST/GraphQL API Payload. Pengecualian: GET berkas media (/api/media/file/...) agar gambar tetap tampil.
 * 2. Catatan kunjungan: setiap halaman yang dibuka pengunjung dari luar ditulis ke logs/kunjungan.log (tidak ikut repo):
 *    waktu (WITA), negara dan IP dari Cloudflare, perangkat/browser, halaman, dan asal tautan.
 *    Data pribadi pengunjung: hanya untuk pengecekan sendiri, jangan dibagikan.
 */
const LOG_DIR = path.join(process.cwd(), 'logs')
const LOG_FILE = path.join(LOG_DIR, 'kunjungan.log')

function device(ua: string) {
  if (/WhatsApp/i.test(ua)) return 'WhatsApp (pratinjau tautan)'
  if (/TelegramBot/i.test(ua)) return 'Telegram (pratinjau tautan)'
  if (/facebookexternalhit|Facebot/i.test(ua)) return 'Facebook/Instagram (pratinjau tautan)'
  if (/bot|crawler|spider|curl|wget/i.test(ua)) return `Bot (${ua.slice(0, 40)})`
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X|Macintosh/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Lainnya'
  const browser = /Instagram/.test(ua) ? 'Instagram' : /FBAN|FBAV/.test(ua) ? 'Facebook' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Browser lain'
  return `${os}, ${browser}`
}

async function logVisit(request: NextRequest) {
  // Hanya buka halaman sungguhan: GET dokumen HTML atau navigasi di dalam situs (RSC), bukan prefetch.
  if (request.method !== 'GET' || request.headers.has('next-router-prefetch') || request.headers.get('purpose') === 'prefetch') return
  const accept = request.headers.get('accept') ?? ''
  if (!accept.includes('text/html') && request.headers.get('rsc') !== '1') return

  const h = request.headers
  const time = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Makassar' })
  const ref = h.get('referer') ?? ''
  const from = ref && !ref.includes(h.get('host') ?? '') ? ref : ''
  const line = [time, h.get('cf-ipcountry') ?? '-', h.get('cf-connecting-ip') ?? '-', device(h.get('user-agent') ?? ''), request.nextUrl.pathname + request.nextUrl.search, from].join('\t')
  try {
    await mkdir(LOG_DIR, { recursive: true })
    await appendFile(LOG_FILE, line + '\n')
  } catch {
    // Gagal mencatat tidak boleh mengganggu pengunjung.
  }
}

export async function proxy(request: NextRequest) {
  // Agen AI yang meminta Markdown (Accept: text/markdown) untuk beranda mendapat versi ringkas dari /index.md.
  if (request.method === 'GET' && request.nextUrl.pathname === '/' && (request.headers.get('accept') ?? '').includes('text/markdown')) {
    return NextResponse.rewrite(new URL('/index.md', request.url))
  }
  // Panel admin tersembunyi: /admin tampil sebagai 404 biasa sampai browser ini membuka alamat rahasianya.
  const gate = normalizeGate(process.env.ADMIN_GATE_PATH)
  if (gate) {
    const token = await gateToken(gate, process.env.PAYLOAD_SECRET ?? '')
    const decision = gateDecision(request.nextUrl.pathname, gate, request.cookies.get(GATE_COOKIE)?.value === token)
    if (decision === 'open') {
      // nextUrl (bukan request.url) supaya alamat tujuan tetap relatif di belakang proxy hosting.
      const target = request.nextUrl.clone()
      target.pathname = '/admin'
      target.search = ''
      const res = NextResponse.redirect(target, { status: 307, headers: { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex' } })
      const secure = request.nextUrl.protocol === 'https:' || request.headers.get('x-forwarded-proto')?.startsWith('https')
      res.cookies.set(GATE_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: Boolean(secure), maxAge: GATE_MAX_AGE, path: '/' })
      return res
    }
    if (decision === 'hide') return NextResponse.rewrite(new URL('/halaman-tidak-ada', request.url))
  }
  if (process.env.SHARE_PREVIEW !== '1') return NextResponse.next()
  const host = (request.headers.get('host') ?? '').split(':')[0]
  const local = host === 'localhost' || host === '127.0.0.1' || host === '[::1]'
  const viaCloudflare = request.headers.has('cf-ray') || request.headers.has('cf-connecting-ip')
  if (local && !viaCloudflare) return NextResponse.next()

  const { pathname } = request.nextUrl
  if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
    if (request.method === 'GET' && pathname.startsWith('/api/media/file/')) return NextResponse.next()
    return new NextResponse('Tidak tersedia di tautan pratinjau.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } })
  }
  await logVisit(request)
  return NextResponse.next()
}

export const config = {
  // Semua rute kecuali aset statis dan gambar (gambar bawaan Next, ikon, OG image, berkas berekstensi gambar/font/skrip).
  // /admin disebut terpisah agar alamat seperti /admin/x.png tidak lolos dari gerbang.
  matcher: ['/admin/:path*', '/((?!_next/static|_next/image|favicon|icon|apple-icon|opengraph-image|twitter-image|.*\\.(?:png|jpe?g|webp|gif|svg|ico|css|js|map|woff2?|txt|xml)$).*)'],
}
