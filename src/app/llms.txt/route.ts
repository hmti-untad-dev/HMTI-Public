import { buildLlmsText } from '@/lib/agent-content'

// Ringkasan situs untuk agen AI (https://llmstxt.org). Isinya dari admin, disegarkan paling lama tiap jam.
export const revalidate = 3600

export async function GET() {
  return new Response(await buildLlmsText(), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
