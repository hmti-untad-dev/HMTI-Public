/**
 * Cache halaman dan data bawaan Next, dengan catatan kedaluwarsa yang dibagi ke semua proses.
 *
 * Bawaan Next menyimpan salinan di disk, tetapi catatan "tag ini sudah dibuang" (revalidateTag) hanya di memori proses
 * yang menerima simpanan admin. Di hosting, proses lain atau proses yang baru dinyalakan ulang tidak tahu, lalu
 * menampilkan data lama sampai satu jam. Di sini catatannya ditulis ke berkas dan dibaca ulang bila berubah.
 *
 * Bergantung pada berkas internal Next: jalankan src/lib/cache-handler.test.ts setelah menaikkan versi Next.
 */
const fs = require('node:fs')
const path = require('node:path')

const FileSystemCache = require('next/dist/server/lib/incremental-cache/file-system-cache').default
const { tagsManifest } = require('next/dist/server/lib/incremental-cache/tags-manifest.external')

// Folder data dipakai bersama oleh semua proses dan tidak ikut terhapus saat deploy (lihat src/lib/data-dir.ts).
const FILE = process.env.DATA_DIR ? path.join(process.env.DATA_DIR, 'cache-tags.json') : path.join(process.cwd(), '.next', 'cache', 'cache-tags.json')

let seen = ''

/** Gabungkan catatan proses lain ke memori proses ini; yang lebih baru menang. */
function pull() {
  try {
    const { mtimeMs, size, ino } = fs.statSync(FILE)
    const stamp = `${mtimeMs}:${size}:${ino}`
    if (stamp === seen) return
    for (const [tag, entry] of Object.entries(JSON.parse(fs.readFileSync(FILE, 'utf8')))) {
      const own = tagsManifest.get(tag) ?? {}
      const merged = { ...own }
      for (const k of ['stale', 'expired']) if (typeof entry[k] === 'number') merged[k] = Math.max(entry[k], own[k] ?? 0)
      tagsManifest.set(tag, merged)
    }
    seen = stamp
  } catch (e) {
    if (e.code !== 'ENOENT') console.error('[cache] catatan tag tidak terbaca:', e.message)
  }
}

function push() {
  const temp = `${FILE}.${process.pid}.tmp`
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true })
    fs.writeFileSync(temp, JSON.stringify(Object.fromEntries(tagsManifest)))
    fs.renameSync(temp, FILE) // Ganti sekaligus, supaya proses lain tidak membaca berkas setengah jadi.
  } catch (e) {
    console.error('[cache] catatan tag tidak tersimpan:', e.message)
  }
}

module.exports = class SharedTagsCache extends FileSystemCache {
  async get(...args) {
    pull()
    return super.get(...args)
  }

  async revalidateTag(...args) {
    pull()
    await super.revalidateTag(...args)
    push()
  }
}
