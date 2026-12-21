const url = process.env.NEXT_PUBLIC_SITE_URL ?? ''

/** Alamat situs dengan dan tanpa www. Kosong di localhost/http, supaya laptop dan salinan latihan tidak terpengaruh. */
export const siteOrigins: string[] = (() => {
  if (!url.startsWith('https://')) return []
  const { host } = new URL(url)
  const bare = host.replace(/^www\./, '')
  return [`https://${bare}`, `https://www.${bare}`]
})()
