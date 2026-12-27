import { SITE_URL } from '@/lib/agent-content'

// Ditulis sendiri (bukan app/robots.ts) karena MetadataRoute.Robots belum mendukung baris Content-Signal.
// Mesin pencari dan agen AI boleh membaca dan mengutip situs, tetapi kontennya tidak untuk melatih model (ai-train=no).
// Alamat admin sengaja tidak disebut: robots.txt dibaca siapa saja. Panelnya disembunyikan gerbang (lib/admin-gate.ts)
// dan halaman loginnya sudah noindex.
export function GET() {
  const body = [
    'User-agent: *',
    'Content-Signal: search=yes, ai-input=yes, ai-train=no',
    'Allow: /',
    'Disallow: /api/',
    'Allow: /api/media/file/',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n')
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } })
}
