import { Article } from 'pixelarticons/react/Article.js'
import { Calendar } from 'pixelarticons/react/Calendar.js'
import { Home } from 'pixelarticons/react/Home.js'
import { Inbox } from 'pixelarticons/react/Inbox.js'
import { SettingsCog } from 'pixelarticons/react/SettingsCog.js'
import { Users } from 'pixelarticons/react/Users.js'
import { Wallet } from 'pixelarticons/react/Wallet.js'

import type { GroupKey } from '@/lib/admin-groups'

const ICONS = { dasbor: Home, konten: Article, kegiatan: Calendar, layanan: Inbox, keuangan: Wallet, kepengurusan: Users, sistem: SettingsCog }

/** Ikon bagian admin, dari set pixelarticons yang juga dipakai di situs. */
export function GroupIcon({ name }: { name: GroupKey | 'dasbor' }) {
  const Icon = ICONS[name]
  return <Icon className="hm-gicon" aria-hidden="true" />
}
