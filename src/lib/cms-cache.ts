import { rmSync } from 'node:fs'
import { join } from 'node:path'

import { revalidatePath, revalidateTag } from 'next/cache'

/**
 * Tag cache untuk semua data CMS yang dibaca halaman publik (lihat getCms di lib/data.ts).
 * Satu tag saja: konten situs saling terkait (foto di beranda, kegiatan, galeri), jadi tiap perubahan
 * di admin menyegarkan semuanya. Murah, karena situs kecil dan perubahan jarang.
 */
export const CMS_TAG = 'cms'

/** Batas aman bila revalidasi otomatis terlewat (mis. data diubah langsung di database): 1 jam. */
export const CMS_TTL = 3600

/**
 * Buang cache data CMS dan halaman jadi. Dipanggil hook Payload setelah dokumen disimpan/dihapus.
 * Di luar server Next (skrip `payload run`, seed) revalidateTag tidak tersedia, padahal cache data tersimpan di
 * disk dan bertahan walau server di-build ulang. Maka berkas cache-nya dihapus langsung; server yang dijalankan
 * berikutnya mengambil data baru. (Skrip memang dijalankan saat server mati.)
 */
export function refreshSiteCache() {
  try {
    revalidateTag(CMS_TAG, { expire: 0 })
    revalidatePath('/', 'layout')
  } catch {
    rmSync(join(process.cwd(), '.next/cache/fetch-cache'), { recursive: true, force: true })
  }
}

/** Koleksi yang tidak pernah tampil di situs publik: perubahannya tidak perlu membuang cache. */
const PRIVATE_SLUGS = new Set(['admin-logs', 'chat-messages', 'users', 'finance-transactions', 'cash-accounts', 'finance-files', 'budgets', 'member-records'])

type Hooked = { slug: string; hooks?: { afterChange?: unknown[]; afterDelete?: unknown[] } }

/** Pasang refreshSiteCache pada afterChange/afterDelete sebuah koleksi Payload. */
export function withRevalidate<C extends Hooked>(c: C): C {
  if (PRIVATE_SLUGS.has(c.slug)) return c
  const hooks = c.hooks ?? {}
  return {
    ...c,
    hooks: {
      ...hooks,
      afterChange: [...(hooks.afterChange ?? []), () => refreshSiteCache()],
      afterDelete: [...(hooks.afterDelete ?? []), () => refreshSiteCache()],
    },
  }
}

/** Pasang refreshSiteCache pada afterChange sebuah global Payload (Pengaturan Situs). */
export function withGlobalRevalidate<G extends { hooks?: { afterChange?: unknown[] } }>(g: G): G {
  const hooks = g.hooks ?? {}
  return { ...g, hooks: { ...hooks, afterChange: [...(hooks.afterChange ?? []), () => refreshSiteCache()] } }
}
