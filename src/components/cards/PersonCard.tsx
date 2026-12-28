import type { CabinetMember } from '@/lib/data'
import { roleLabel } from '@/lib/format'
import { photoSize, photoSources } from '@/lib/photo-sources'
import { PixelPortrait } from '../ui/PixelPortrait'

type Props = {
  member: CabinetMember
  /** Urutan kartu (tidak lagi ditampilkan; dipertahankan agar pemanggil tidak berubah). */
  index?: number
  total?: number
  className?: string
  /** Ukuran kecil yang mengisi sel grid (dipakai koordinator di beranda), bukan lebar tetap. */
  compact?: boolean
}

/** Kartu orang. Gaya final (editorial a la referensi) dipasang di sini tanpa menyentuh halaman. */
export function PersonCard({ member, index, total, className = '', compact = false }: Props) {
  return (
    <figure className={`${compact ? 'w-full min-w-0' : 'w-44 shrink-0 sm:w-52'} ${className}`} data-tilt>
      <div className={`relative w-full ${member.poster ? 'aspect-[4/5]' : 'aspect-[3/4]'} overflow-hidden border border-line bg-scrim`}>
        <PixelPortrait
          src={member.photo?.sizes?.card?.url ?? member.photo?.url ?? null}
          sources={photoSources(member.photo)}
          size={photoSize(member.photo)}
          name={member.person.name}
          focus={member.focus}
        />
      </div>
      <figcaption className="mt-3">
        <p className={`font-display font-semibold leading-tight ${compact ? 'text-sm' : ''}`}>{member.person.name}</p>
        <p className={`${compact ? 'text-xs' : 'text-sm'} text-ink-muted`}>{roleLabel(member.position, member.department?.name, member.picOf)}</p>
      </figcaption>
    </figure>
  )
}
