import type { Payload } from 'payload'

/** Bagian-bagian admin. Urutannya dipakai menu samping dan dasbor: yang paling sering dibuka lebih dulu. */
export const GROUPS = [
  { key: 'konten', label: 'Konten' },
  { key: 'kegiatan', label: 'Kegiatan' },
  { key: 'layanan', label: 'Layanan' },
  { key: 'keuangan', label: 'Keuangan' },
  { key: 'kepengurusan', label: 'Kepengurusan' },
  { key: 'sistem', label: 'Sistem' },
] as const
export type GroupKey = (typeof GROUPS)[number]['key']

export const groupHref = (key: GroupKey) => `/admin/bagian/${key}`

type Access = { read?: unknown; create?: unknown; update?: unknown }
export type Permissions = { collections?: Record<string, Access>; globals?: Record<string, Access> }
export type Entity = { slug: string; type: 'collections' | 'globals'; label: string; href: string }
export type NavGroup = { key: GroupKey; label: string; entities: Entity[] }

const text = (l: unknown): string => (typeof l === 'string' ? l : l && typeof l === 'object' ? String((l as Record<string, string>).id ?? Object.values(l)[0] ?? '') : '')

/** Menu yang boleh dibuka akun ini, dikelompokkan menurut admin.group. Bagian tanpa isi tidak disertakan. */
export function navGroups(payload: Payload, permissions: Permissions = {}): NavGroup[] {
  const { collections, globals } = payload.config
  const all = [
    ...collections.map((c) => ({ c, type: 'collections' as const, label: text(c.labels?.plural) || c.slug })),
    ...globals.map((c) => ({ c, type: 'globals' as const, label: text(c.label) || c.slug })),
  ].filter(({ c, type }) => c.admin?.hidden !== true && Boolean(permissions[type]?.[c.slug]?.read))
  return GROUPS.map((g) => ({
    ...g,
    entities: all.filter(({ c }) => c.admin?.group === g.label).map(({ c, type, label }) => ({ slug: c.slug, type, label, href: `/admin/${type}/${c.slug}` })),
  })).filter((g) => g.entities.length > 0)
}
