/** Koleksi yang tidak pernah tampil di situs publik: perubahannya tidak perlu membuang cache. */
const PRIVATE_SLUGS = new Set(['admin-logs', 'chat-messages', 'users', 'finance-transactions', 'cash-accounts', 'finance-files', 'budgets', 'member-records', 'lpj-references'])

export const isPrivateSlug = (slug: string) => PRIVATE_SLUGS.has(slug)
