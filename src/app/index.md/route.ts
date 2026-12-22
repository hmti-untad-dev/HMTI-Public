import { buildLlmsText } from '@/lib/agent-content'

// Versi Markdown beranda. proxy.ts mengarahkan GET / ke sini bila klien meminta Accept: text/markdown.
export const revalidate = 3600

export async function GET() {
  return new Response(await buildLlmsText(), { headers: { 'content-type': 'text/markdown; charset=utf-8', vary: 'Accept' } })
}
