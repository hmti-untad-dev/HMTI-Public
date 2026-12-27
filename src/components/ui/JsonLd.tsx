import { jsonLdString } from '@/lib/schema'

export function JsonLd({ data }: { data: unknown }) {
  return data ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} /> : null
}
