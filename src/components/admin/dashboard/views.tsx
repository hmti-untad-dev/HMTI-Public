import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter, SetStepNav } from '@payloadcms/ui'
import { notFound, redirect } from 'next/navigation'
import type { AdminViewServerProps, Payload, TypedUser } from 'payload'

import { navGroups, type Permissions } from '@/lib/admin-groups'
import { toView, VIEW_PREFERENCE } from '@/lib/dashboard'
import { loadGroup, loadHome } from '@/lib/dashboard-data'

import { DashboardPage } from './DashboardPage'

/** Hal dasar untuk pengurus yang baru pertama kali membuka admin. */
const BASICS = [
  { title: 'Cari menu', text: 'Semua bagian ada di menu samping. Klik nama bagian untuk ringkasannya, atau tanda panah untuk langsung memilih menunya. Di HP, buka lewat tombol ☰.' },
  { title: 'Baca tombol ?', text: 'Di bawah judul setiap halaman ada tautan "? Alur dan cara kerja" yang menjelaskan fungsi, langkah, dan tempat isinya tampil di situs.' },
  { title: 'Simpan', text: 'Perubahan baru tersimpan setelah menekan Simpan. Berita dan riset bisa disimpan sebagai draf dulu, lalu diterbitkan.' },
  { title: 'Ganti tampilan', text: 'Pilih Bento, Meja kerja, atau Laporan di atas. Isinya sama, hanya susunannya yang berbeda, dan pilihanmu tidak mengubah tampilan pengurus lain.' },
  { title: 'Salah ubah?', text: 'Berita dan riset punya riwayat versi untuk dipulihkan. Semua perubahan juga tercatat di Log Aktivitas, jadi mudah dilacak.' },
]

async function viewOf(payload: Payload, user: TypedUser) {
  const { docs } = await payload.find({
    collection: 'payload-preferences',
    depth: 0,
    limit: 1,
    pagination: false,
    where: { and: [{ key: { equals: VIEW_PREFERENCE } }, { 'user.relationTo': { equals: user.collection } }, { 'user.value': { equals: user.id } }] },
  })
  return toView(docs[0]?.value)
}

/** Menggantikan dasbor bawaan Payload. */
export async function HomeView({ initPageResult }: AdminViewServerProps) {
  const { req } = initPageResult
  const { payload, user } = req
  if (!user) redirect('/admin/login')
  const permissions = initPageResult.permissions as Permissions
  const [page, view] = await Promise.all([loadHome({ payload, user, permissions }), viewOf(payload, user)])
  return (
    <Gutter>
      <SetStepNav nav={[]} />
      <DashboardPage page={page} view={view} groups={navGroups(payload, permissions).map((g) => g.key)}>
        <details className="hm-basics">
          <summary>Baru pertama kali memakai admin?</summary>
          <dl>
            {BASICS.map((b) => (
              <div key={b.title}>
                <dt>{b.title}</dt>
                <dd>{b.text}</dd>
              </div>
            ))}
          </dl>
        </details>
      </DashboardPage>
    </Gutter>
  )
}

/**
 * Halaman ringkasan satu bagian: /admin/bagian/<bagian>.
 * Payload menganggap halaman tambahan sebagai halaman umum, jadi login dan hak akses wajib diperiksa di sini.
 */
export async function GroupView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, visibleEntities, locale } = initPageResult
  const { payload, user } = req
  const key = String(params?.segments?.[1] ?? '')
  if (!user) redirect(`/admin/login?redirect=${encodeURIComponent(`/admin/bagian/${key}`)}`)
  if (!initPageResult.permissions.canAccessAdmin) redirect('/admin/unauthorized')
  const permissions = initPageResult.permissions as Permissions
  const year = typeof searchParams?.tahun === 'string' ? searchParams.tahun : undefined
  const [page, view] = await Promise.all([loadGroup({ payload, user, permissions }, key, year), viewOf(payload, user)])
  if (!page) notFound()
  return (
    <DefaultTemplate i18n={req.i18n} locale={locale} params={params} payload={payload} permissions={initPageResult.permissions} req={req} searchParams={searchParams} user={user} visibleEntities={{ collections: visibleEntities.collections, globals: visibleEntities.globals }}>
      <Gutter>
        <SetStepNav nav={[{ label: page.title }]} />
        <DashboardPage page={page} view={view} groups={[]} />
      </Gutter>
    </DefaultTemplate>
  )
}
