import { SITE_URL } from '@/lib/agent-content'

// Ditulis sendiri (bukan app/robots.ts) karena MetadataRoute.Robots belum mendukung baris Content-Signal.
// Mesin pencari dan agen AI boleh membaca dan mengutip situs, tetapi kontennya tidak untuk melatih model (ai-train=no).
// Panel admin dan API Payload tidak perlu diindeks.
export function GET() {
  const body = [
    'User-agent: *',
    'Content-Signal: search=yes, ai-input=yes, ai-train=no',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    'Allow: /api/media/file/',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n')
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } })
}
