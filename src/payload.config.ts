import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { id } from '@payloadcms/translations/languages/id'
import { buildConfig, type CollectionConfig, type Field, type GlobalConfig } from 'payload'
import sharp from 'sharp'

import { AdminLogs } from './collections/AdminLogs'
import { Achievements } from './collections/Achievements'
import { Albums } from './collections/Albums'
import { Articles } from './collections/Articles'
import { BestPhotos } from './collections/BestPhotos'
import { ChatMessages } from './collections/ChatMessages'
import { Budgets } from './collections/Budgets'
import { CashAccounts } from './collections/CashAccounts'
import { Communities } from './collections/Communities'
import { Departments } from './collections/Departments'
import { Digests } from './collections/Digests'
import { Censuses } from './collections/Censuses'
import { Works } from './collections/Works'
import { Documents } from './collections/Documents'
import { Editions } from './collections/Editions'
import { Faqs } from './collections/Faqs'
import { FinanceFiles } from './collections/FinanceFiles'
import { FinanceReports } from './collections/FinanceReports'
import { FinanceTransactions } from './collections/FinanceTransactions'
import { Inventory } from './collections/Inventory'
import { Loans } from './collections/Loans'
import { Media } from './collections/Media'
import { MemberRecords } from './collections/MemberRecords'
import { LpjReferences } from './collections/LpjReferences'
import { Memberships } from './collections/Memberships'
import { Partners } from './collections/Partners'
import { People } from './collections/People'
import { Periods } from './collections/Periods'
import { Programs } from './collections/Programs'
import { Researches } from './collections/Researches'
import { ServiceRequests } from './collections/ServiceRequests'
import { Letters } from './collections/Letters'
import { Services } from './collections/Services'
import { SpecialDays } from './collections/SpecialDays'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { ADMIN_HELP } from './content/admin-help'
import { groupHref, GROUPS } from './lib/admin-groups'
import { withAudit, withGlobalAudit } from './lib/audit'
import { withGlobalRevalidate, withRevalidate } from './lib/cms-cache'
import { dataPath } from './lib/data-dir'
import { siteOrigins } from './lib/site-origins'
import { LEXICAL_ID } from './content/admin-i18n'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Memasang panduan dari content/admin-help.ts sebagai keterangan di bawah judul (daftar maupun saat mengedit):
 * satu kalimat fungsi, ditambah tautan "?" yang membuka alur dan cara kerja bila panduannya punya rincian.
 */
const help = (topic: string) => ({ path: '/components/admin/HelpButton#HelpButton', clientProps: { topic } })
/**
 * Petunjuk bawaan untuk kolom yang sering membingungkan pengurus baru. Hanya dipasang bila kolom belum punya
 * keterangan sendiri.
 */
const FIELD_HINTS: Record<string, string> = {
  order: 'Urutan tampil: angka kecil tampil lebih dulu. Boleh dikosongkan.',
}
function withHints(fields: Field[]): Field[] {
  return fields.map((f) => {
    if ('fields' in f && Array.isArray(f.fields)) return { ...f, fields: withHints(f.fields) } as Field
    if (f.type === 'tabs') return { ...f, tabs: f.tabs.map((t) => ({ ...t, fields: withHints(t.fields) })) }
    if ('name' in f && FIELD_HINTS[f.name] && !(f.admin as { description?: unknown } | undefined)?.description) return { ...f, admin: { ...f.admin, description: FIELD_HINTS[f.name] } } as Field
    return f
  })
}

function withHelp(c: CollectionConfig): CollectionConfig {
  const h = ADMIN_HELP[c.slug]
  const components = c.admin?.components ?? {}
  return {
    ...c,
    fields: withHints(c.fields),
    admin: {
      ...c.admin,
      // Tab "API" (JSON mentah) tidak berguna bagi pengurus dan sering membingungkan.
      hideAPIURL: true,
      ...(h && { description: c.admin?.description ?? h.summary }),
      components: {
        ...components,
        ...(h && { Description: components.Description ?? help(c.slug) }),
        edit: { ...components.edit, beforeDocumentControls: [...(components.edit?.beforeDocumentControls ?? []), '/components/admin/NewDocTitle#NewDocTitle'] },
      },
    },
  }
}

function withGlobalHelp(g: GlobalConfig): GlobalConfig {
  const h = ADMIN_HELP[g.slug]
  if (!h) return { ...g, admin: { ...g.admin, hideAPIURL: true } }
  const components = g.admin?.components ?? {}
  return {
    ...g,
    admin: {
      ...g.admin,
      hideAPIURL: true,
      description: g.admin?.description ?? h.summary,
      components: { ...components, elements: { ...components.elements, Description: components.elements?.Description ?? help(g.slug) } },
    },
  }
}
const databaseURI = process.env.DATABASE_URI || `file:${dataPath('hmti.db')}`

// Bawaan SQLite di folder data (lib/data-dir.ts), termasuk di hosting. Postgres tetap bisa: DATABASE_URI=postgres://...
const db = databaseURI.startsWith('postgres')
  ? postgresAdapter({ pool: { connectionString: databaseURI } })
  : sqliteAdapter({ client: { url: databaseURI } })

// Email keluar (form Kontak, chat FAQ, permintaan layanan). Aktif bila SMTP_HOST diisi di .env, mis. Gmail:
// SMTP_HOST=smtp.gmail.com, SMTP_PORT=465, SMTP_USER=alamat gmail, SMTP_PASS=App Password (bukan password akun).
// Tanpa itu, pesan tetap tersimpan di admin (Pesan Masuk) dan Payload hanya mencatat email di log server.
const smtpPort = Number(process.env.SMTP_PORT || 465)
const email = process.env.SMTP_HOST
  ? nodemailerAdapter({
      defaultFromAddress: process.env.SMTP_FROM || process.env.SMTP_USER || '',
      defaultFromName: 'Situs HMTI UNTAD',
      transportOptions: {
        host: process.env.SMTP_HOST,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      },
    })
  : undefined

export default buildConfig({
  admin: {
    user: Users.slug,
    // Tanggal gaya Indonesia, mis. "7 November 2026, 14.54" (bawaan Payload menghasilkan "November ke-7 2026").
    dateFormat: 'd MMMM yyyy, HH.mm',
    meta: { titleSuffix: ' — HMTI Admin', icons: [{ rel: 'icon', type: 'image/webp', url: '/brand/hmti-logo-192.webp' }] },
    components: {
      graphics: { Logo: '/components/admin/AdminGraphics#AdminLogo', Icon: '/components/admin/AdminGraphics#AdminIcon' },
      header: ['/components/admin/TrainingBanner#TrainingBanner'],
      Nav: '/components/admin/AdminNav#AdminNav',
      views: {
        dashboard: { Component: '/components/admin/dashboard/views#HomeView' },
        ...Object.fromEntries(GROUPS.map((g) => [g.key, { Component: '/components/admin/dashboard/views#GroupView', path: groupHref(g.key).replace('/admin', '') as `/${string}`, exact: true, meta: { title: g.label } }])),
      },
    },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [
    // Urutan grup di navigasi admin mengikuti urutan pertama kemunculannya di sini.
    // Konten
    Articles,
    Albums,
    BestPhotos,
    Achievements,
    Testimonials,
    Researches,
    Digests,
    Censuses,
    Works,
    Faqs,
    Documents,
    Partners,
    // Kegiatan
    Programs,
    Editions,
    SpecialDays,
    // Layanan
    Services,
    ServiceRequests,
    Letters,
    ChatMessages,
    Inventory,
    Loans,
    // Keuangan
    FinanceTransactions,
    Budgets,
    FinanceReports,
    CashAccounts,
    FinanceFiles,
    // Kepengurusan
    Periods,
    People,
    Departments,
    Memberships,
    MemberRecords,
    LpjReferences,
    Communities,
    // Sistem
    Users,
    Media,
    AdminLogs,
  ]
    .map(withHelp)
    .map(withAudit)
    // Simpan/hapus di admin langsung menyegarkan cache situs publik.
    .map(withRevalidate),
  globals: [SiteSettings].map(withGlobalHelp).map(withGlobalAudit).map(withGlobalRevalidate),
  // Antarmuka admin berbahasa Indonesia (pengguna tetap bisa mengganti bahasa di halaman Akun).
  i18n: { supportedLanguages: { id }, fallbackLanguage: 'id', translations: { id: { lexical: LEXICAL_ID } } },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  // Di domain sungguhan, login admin hanya berlaku untuk permintaan dari situs ini sendiri.
  csrf: siteOrigins,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db,
  email,
  sharp,
})
