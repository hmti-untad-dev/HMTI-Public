import path from 'node:path'

/**
 * Folder data yang harus bertahan: database, media, surat, dan bukti keuangan. Di laptop = folder proyek.
 * Di hosting isi DATA_DIR dengan alamat lengkap di luar folder aplikasi (mis. /home/u123/hmti-data), karena folder
 * aplikasi ditimpa setiap kali kode diperbarui. Jangan taruh di public_html: surat dan bukti kas akan terbuka.
 */
const root = process.env.DATA_DIR

if (root && !path.isAbsolute(root)) throw new Error('DATA_DIR harus alamat lengkap, diawali "/".')

export const dataPath = (...parts: string[]) => path.join(/* turbopackIgnore: true */ root || process.cwd(), ...parts)
