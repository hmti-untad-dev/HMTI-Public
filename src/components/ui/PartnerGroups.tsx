import { mediaOf } from '@/lib/data'
import type { Partner } from '@/payload-types'
import { PartnerLogos } from './PartnerLogos'

export const PARTNER_ROLES: { value: NonNullable<Partner['role']>; label: string }[] = [
  { value: 'kolaborator', label: 'Kolaborator' },
  { value: 'sponsor-utama', label: 'Sponsor utama' },
  { value: 'sponsor', label: 'Sponsor' },
  { value: 'media', label: 'Media partner' },
]

/** Mitra per peran (kolaborator → media partner): logo dalam grid, mitra tanpa logo sebagai teks. */
export function PartnerGroups({ partners }: { partners: Partner[] }) {
  const groups = PARTNER_ROLES.map((r) => ({ ...r, items: partners.filter((p) => p.role === r.value) })).filter((g) => g.items.length > 0)
  return (
    <div className="space-y-6">
      {groups.map((g) => (
        <div key={g.value} className="grid gap-3 sm:grid-cols-[10rem_1fr]">
          <h3 className="pt-1.5 text-sm font-semibold text-ink-muted">{g.label}</h3>
          <div className="space-y-3">
            <PartnerLogos partners={g.items} size="sm" />
            <ul className="flex flex-wrap gap-2">
              {g.items
                .filter((p) => !mediaOf(p.logo)?.url)
                .map((p) => (
                  <li key={p.id}>
                    {p.url ? (
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-block border border-line px-3 py-1.5 text-sm hover:border-brand">
                        {p.name}
                      </a>
                    ) : (
                      <span className="inline-block border border-line px-3 py-1.5 text-sm">{p.name}</span>
                    )}
                  </li>
                ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  )
}
