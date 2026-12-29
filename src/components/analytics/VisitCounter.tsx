import Script from 'next/script'

import { UMAMI_DOMAINS, UMAMI_SCRIPT, UMAMI_WEBSITE_ID, visitFilterScript } from '@/lib/analytics'

/** Penghitung pengunjung. Hanya di layout situs publik; panel admin punya layout sendiri dan tidak dihitung. */
export function VisitCounter() {
  if (!UMAMI_WEBSITE_ID) return null
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: visitFilterScript }} />
      <Script
        src={UMAMI_SCRIPT}
        strategy="afterInteractive"
        data-website-id={UMAMI_WEBSITE_ID}
        data-domains={UMAMI_DOMAINS}
        data-before-send="hmtiVisitFilter"
      />
    </>
  )
}
