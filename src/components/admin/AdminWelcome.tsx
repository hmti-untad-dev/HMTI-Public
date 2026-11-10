import type { CollectionSlug, Payload } from 'payload'

import { ADMIN_HELP } from '@/content/admin-help'

type Label = string | Record<string, string>
type Entity = { label: Label; slug: string; type: 'collections' | 'globals' }
type NavGroup = { label: string; entities: Entity[] }
type Permissions = { collections?: Record<string, { read?: boolean; create?: boolean }>; globals?: Record<string, { read?: boolean }> }
type Props = { payload: Payload; user?: { name?: string | null; email?: string; roles?: string[] } | null; permissions?: Permissions }

/** Urutan bagian di peta admin: yang paling sering dipakai lebih dulu, Sistem terakhir. */
const GROUP_ORDER = ['Konten', 'Kegiatan', 'Layanan', 'Kepengurusan', 'Sistem']
const rank = (label: string) => (GROUP_ORDER.includes(label) ? GROUP_ORDER.indexOf(label) : GROUP_ORDER.length)
/** Kelompokkan koleksi dan global yang boleh dibaca user ini menurut admin.group, sesuai urutan di config. */
function groupsFor(payload: Payload, permissions: Permissions = {}): NavGroup[] {
  const map = new Map<string, Entity[]>()
  const add = (group: unknown, e: Entity) => {
    const label = typeof group === 'string' ? group : 'Lainnya'
    map.set(label, [...(map.get(label) ?? []), e])
  }
  for (const c of payload.config.collections) {
    if (c.admin?.hidden === true || !permissions.collections?.[c.slug]?.read) continue
    add(c.admin?.group, { label: (c.labels?.plural as Label) ?? c.slug, slug: c.slug, type: 'collections' })
  }
  for (const g of payload.config.globals) {
    if (g.admin?.hidden === true || !permissions.globals?.[g.slug]?.read) continue
    add(g.admin?.group, { label: (g.label as Label) ?? g.slug, slug: g.slug, type: 'globals' })
  }
  return [...map].map(([label, entities]) => ({ label, entities })).sort((a, b) => rank(a.label) - rank(b.label))
}

/** Koleksi yang isinya datang dari pengunjung atau dibuat otomatis: tidak perlu tombol "+ Baru". */
const AUTO_FILLED = new Set(['service-requests', 'chat-messages', 'letters', 'loans', 'admin-logs'])

/** Pintasan kerja per bagian; hanya yang boleh dibuka user ini yang tampil. */
const SHORTCUTS: { label: string; href: string; slug: string; hint: string }[] = [
  { label: 'Tulis berita', href: '/admin/collections/articles/create', slug: 'articles', hint: 'Simpan sebagai draf dulu bila belum siap terbit' },
  { label: 'Tambah foto dokumentasi', href: '/admin/collections/albums', slug: 'albums', hint: 'Buka album kegiatan, lalu unggah foto' },
  { label: 'Perbarui edisi kegiatan', href: '/admin/collections/editions', slug: 'editions', hint: 'Tanggal, status, dan rangkaian acara' },
  { label: 'Atur pengurus dan foto', href: '/admin/collections/memberships', slug: 'memberships', hint: 'Jabatan per periode, termasuk foto bersama' },
  { label: 'Balas pesan masuk', href: '/admin/collections/chat-messages', slug: 'chat-messages', hint: 'Dari form Kontak dan chat FAQ' },
  { label: 'Kelola inventaris', href: '/admin/collections/inventory', slug: 'inventory', hint: 'Stok barang dan peminjaman' },
  { label: 'Pengaturan situs', href: '/admin/globals/site-settings', slug: 'site-settings', hint: 'Identitas, beranda, kontak, kursor' },
]

/** Lima hal dasar untuk pengurus yang baru pertama kali membuka admin. */
const BASICS: { title: string; text: string }[] = [
  { title: 'Cari menu', text: 'Semua bagian ada di peta di bawah, dikelompokkan menurut tugas. Menu lengkap juga ada di tombol ☰ kiri atas.' },
  { title: 'Baca tombol ?', text: 'Di bawah judul setiap halaman ada tautan "? Alur dan cara kerja" yang menjelaskan fungsi, langkah, dan tempat isinya tampil di situs.' },
  { title: 'Simpan', text: 'Perubahan baru tersimpan setelah menekan Simpan (kanan atas). Berita dan riset bisa disimpan sebagai draf dulu, lalu Terbitkan.' },
  { title: 'Foto', text: 'Pilih foto dari Media atau seret berkas ke kotak foto. Untuk foto berdua/bertiga, klik wajah orangnya di Fokus foto.' },
  { title: 'Salah ubah?', text: 'Berita dan riset punya riwayat versi untuk dipulihkan. Semua perubahan juga tercatat di Log Aktivitas, jadi mudah dilacak.' },
]

const labelOf = (l: Label) => (typeof l === 'string' ? l : (l.id ?? l.en ?? Object.values(l)[0] ?? ''))

type Todo = { label: string; count: number; href: string; hint: string }

/** Nomor hari WITA untuk membandingkan tanggal peminjaman dengan hari ini. */
const todayIso = () => new Date(Date.now() + 8 * 3_600_000).toISOString().slice(0, 10)

async function count(payload: Payload, collection: 'service-requests' | 'chat-messages' | 'loans', where: Record<string, unknown>) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (await payload.count({ collection, where: where as any, overrideAccess: true })).totalDocs
  } catch {
    return 0
  }
}

const q = (o: Record<string, string>) => '?' + new URLSearchParams(o).toString()

/**
 * Sambutan di atas dashboard admin: hal yang perlu ditindaklanjuti hari ini (permintaan baru, pesan belum dibalas,
 * peminjaman yang jatuh tempo) dan pintasan kerja yang paling sering dipakai.
 */
export async function AdminWelcome({ payload, user, permissions }: Props) {
  const today = todayIso()
  const [requests, messages, pickup, overdue] = await Promise.all([
    count(payload, 'service-requests', { status: { equals: 'baru' } }),
    count(payload, 'chat-messages', { status: { equals: 'baru' } }),
    count(payload, 'loans', { and: [{ status: { equals: 'dijadwalkan' } }, { from: { less_than_equal: `${today}T23:59:59.999+08:00` } }] }),
    count(payload, 'loans', { and: [{ status: { equals: 'dipinjam' } }, { to: { less_than: `${today}T00:00:00.000+08:00` } }] }),
  ])

  const todos: Todo[] = [
    { label: 'Permintaan layanan baru', count: requests, href: `/admin/collections/service-requests${q({ 'where[status][equals]': 'baru' })}`, hint: 'Periksa surat, lalu ubah status ke Diproses.' },
    { label: 'Pesan belum dibalas', count: messages, href: `/admin/collections/chat-messages${q({ 'where[status][equals]': 'baru' })}`, hint: 'Dari form Kontak, chat FAQ, dan layanan Bisnis.' },
    { label: 'Barang siap diambil', count: pickup, href: `/admin/collections/loans${q({ 'where[status][equals]': 'dijadwalkan' })}`, hint: 'Ubah ke Dipinjam saat barang diserahkan.' },
    { label: 'Peminjaman lewat tenggat', count: overdue, href: `/admin/collections/loans${q({ 'where[status][equals]': 'dipinjam' })}`, hint: 'Hubungi peminjam atau tandai Dikembalikan.' },
  ]
  const pending = todos.filter((t) => t.count > 0)

  // Peta admin: semua bagian yang boleh dibuka user ini, lengkap dengan fungsinya dan jumlah isinya.
  const groups = groupsFor(payload, permissions)
  const counts = new Map<string, number>()
  await Promise.all(
    groups.flatMap((g) =>
      g.entities
        .filter((e) => e.type === 'collections')
        .map(async (e) => {
          try {
            counts.set(e.slug, (await payload.count({ collection: e.slug as CollectionSlug, overrideAccess: true })).totalDocs)
          } catch {
            /* koleksi tanpa hitungan: kartu tetap tampil tanpa angka */
          }
        }),
    ),
  )
  const canRead = (slug: string) => Boolean(permissions?.collections?.[slug]?.read || permissions?.globals?.[slug]?.read)
  const shortcuts = SHORTCUTS.filter((s) => canRead(s.slug)).slice(0, 6)
  const name = user?.name?.trim() || user?.email?.split('@')[0] || 'pengurus'

  // Aktivitas terbaru dari log admin; hanya superadmin yang boleh membaca log.
  const isSuper = Boolean(user?.roles?.includes('superadmin'))
  const logs = isSuper ? (await payload.find({ collection: 'admin-logs', sort: '-createdAt', limit: 6, depth: 0, overrideAccess: true })).docs : []
  // "Berita" -> "berita", tetapi singkatan seperti "FAQ" tetap kapital.
  const entityText = (label?: string | null) => (label && label !== label.toUpperCase() ? label.toLowerCase() : (label ?? ''))
  const ACTION: Record<string, string> = { buat: 'membuat', ubah: 'mengubah', hapus: 'menghapus', masuk: 'masuk ke admin' }
  const when = (iso: string) => new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Makassar', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))

  return (
    <section className="hm-welcome" aria-label="Ringkasan admin">
      <div className="hm-welcome__head">
        <div>
          <p className="hm-eyebrow">Ruang pengurus · HMTI UNTAD</p>
          <h1 className="hm-welcome__title">Halo, {name}.</h1>
          <p className="hm-welcome__lead">
            Semua yang tampil di situs diatur dari sini. Setiap daftar punya tombol <span className="hm-kbd">?</span> yang menjelaskan fungsi dan alurnya.
          </p>
        </div>
        <a className="hm-btn hm-btn--ghost" href="/" target="_blank" rel="noreferrer">
          Buka situs <span aria-hidden="true">↗</span>
        </a>
      </div>

      <div className="hm-welcome__grid">
        <div className="hm-panel">
          <h2 className="hm-eyebrow">Perlu ditindaklanjuti</h2>
          {pending.length === 0 ? (
            <p className="hm-empty">Tidak ada yang menunggu. Permintaan dan pesan baru akan muncul di sini.</p>
          ) : (
            <ul className="hm-todos">
              {pending.map((t) => (
                <li key={t.label}>
                  <a href={t.href}>
                    <span className="hm-todo__n">{t.count}</span>
                    <span>
                      <span className="hm-todo__label">{t.label}</span>
                      <span className="hm-todo__hint">{t.hint}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="hm-panel">
          <h2 className="hm-eyebrow">Pintasan untuk kamu</h2>
          <ul className="hm-shortcuts">
            {shortcuts.map((s) => (
              <li key={s.href}>
                <a href={s.href}>
                  <span>
                    {s.label}
                    <span className="hm-shortcuts__hint">{s.hint}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <details className="hm-panel hm-basics">
        <summary>
          <span className="hm-eyebrow">Baru pertama kali?</span>
          <span className="hm-basics__title">Lima dasar memakai admin (1 menit)</span>
        </summary>
        <ol>
          {BASICS.map((b, i) => (
            <li key={b.title}>
              <span className="hm-step-n" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span>
                <b>{b.title}.</b> {b.text}
              </span>
            </li>
          ))}
        </ol>
      </details>

      {isSuper && (
        <div className="hm-panel hm-activity">
          <div className="hm-activity__head">
            <h2 className="hm-eyebrow">Aktivitas terbaru</h2>
            <a href="/admin/collections/admin-logs">Lihat semua log →</a>
          </div>
          {logs.length === 0 ? (
            <p className="hm-empty">Belum ada aktivitas tercatat. Setiap buat, ubah, hapus, dan masuk admin akan muncul di sini.</p>
          ) : (
            <ul className="hm-log">
              {logs.map((l) => (
                <li key={l.id}>
                  <time dateTime={l.createdAt}>{when(l.createdAt)}</time>
                  <span>
                    <b>{l.userLabel}</b> {ACTION[l.action ?? ''] ?? l.action}
                    {l.action !== 'masuk' && (
                      <>
                        {' '}
                        {entityText(l.entityLabel)}
                        {l.title && l.title !== l.entityLabel && (
                          <>
                            {' '}
                            <b>{l.title}</b>
                          </>
                        )}
                      </>
                    )}
                    {l.changes && <span className="hm-log__changes"> · {l.changes}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="hm-map">
        {groups.map((g) => (
          <section key={g.label} className="hm-map__group" aria-label={g.label}>
            <h2 className="hm-map__label">{g.label}</h2>
            <ul className="hm-map__grid">
              {g.entities.map((e) => {
                const href = `/admin/${e.type}/${e.slug}`
                const n = counts.get(e.slug)
                return (
                  <li key={e.slug} className="hm-map__card">
                    <a href={href} className="hm-map__link">
                      <span className="hm-map__title">{labelOf(e.label)}</span>
                      {ADMIN_HELP[e.slug] && <span className="hm-map__desc">{ADMIN_HELP[e.slug].summary}</span>}
                    </a>
                    <span className="hm-map__foot">
                      <span className="hm-map__count">{e.type === 'collections' ? `${n ?? '–'} isi` : 'Pengaturan'}</span>
                      {e.type === 'collections' && !AUTO_FILLED.has(e.slug) && permissions?.collections?.[e.slug]?.create !== false && (
                        <a href={`${href}/create`} className="hm-map__new" aria-label={`Tambah ${labelOf(e.label)}`}>
                          + Baru
                        </a>
                      )}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}
