/**
 * Sekali jalan: `npx payload run scripts/ifest-2025-mitra-logo.ts` (hentikan server dulu).
 * Memasang logo mitra I-Fest 2025 dari seed-assets/mitra-ifest-2025/ (tidak ikut repo),
 * menyetel tampilan di tema gelap (termasuk logo khusus tema gelap), dan menambah Info Camaba (media partner) serta Indibiz (sponsor) ke I-Fest 2025.
 */
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'

type Dark = 'asli' | 'putih' | 'pelat'
// nama mitra di data → [berkas logo, tampilan di tema gelap]
const LOGO: Record<string, [string, Dark]> = {
  'Nilam Sari Lawira': ['nilam-sari-lawira', 'putih'],
  'OJK Sulawesi Tengah': ['ojk-sulteng', 'asli'],
  'Diskominfosantik Sulteng': ['diskominfosantik-sulteng', 'pelat'],
  'Tribun Palu': ['tribun-palu', 'asli'],
  'Yukensi Bikin Baju': ['yukensi', 'asli'],
  'Yayasan Merah Putih Sulteng': ['yayasan-merah-putih-sulteng', 'putih'],
  BaCoding: ['bacoding', 'asli'],
  'Berdikari Project': ['berdikari-project', 'putih'],
  'Info Camaba': ['info-camaba', 'asli'],
  Indibiz: ['indibiz', 'putih'],
  'Info Lomba IT': ['info-lomba-it', 'asli'],
  TeknoEvent: ['teknoevent', 'asli'],
  'CSRELATED Competition': ['csrelated', 'asli'],
  'Lomba Tekno': ['lomba-tekno', 'asli'],
  'TeknoEvent Campus': ['teknoevent-campus', 'asli'],
  'Lomba UI/UX': ['lomba-uiux', 'asli'],
  'Smart Kitchen': ['smart-kitchen', 'asli'],
  Caffino: ['caffino', 'asli'],
  Basnap: ['basnap', 'asli'],
}

// Logo resmi versi latar gelap (dari situs mitra), dipakai di tema gelap menggantikan logo biasa.
const LOGO_DARK: Record<string, string> = {
  'Diskominfosantik Sulteng': 'diskominfosantik-sulteng-gelap',
}

const payload = await getPayload({ config })
const dir = path.resolve('seed-assets/mitra-ifest-2025')
const edition = (await payload.find({ collection: 'editions', where: { title: { equals: 'Informatics Festival 2025' } }, limit: 1, depth: 0 })).docs[0]
if (!edition) throw new Error('Edisi Informatics Festival 2025 tidak ditemukan')

for (const [name, [file, dark]] of Object.entries(LOGO)) {
  let p = (await payload.find({ collection: 'partners', where: { name: { equals: name } }, limit: 1, depth: 0 })).docs[0]
  const filePath = path.join(dir, `mitra-${file}.png`)
  if (p?.logo) {
    await payload.update({ collection: 'media', id: typeof p.logo === 'object' ? p.logo.id : p.logo, data: {}, filePath, overwriteExistingFiles: true })
  } else {
    const media = await payload.create({ collection: 'media', data: { alt: `Logo ${name}` }, filePath })
    if (p) {
      await payload.update({ collection: 'partners', id: p.id, data: { logo: media.id } })
    } else {
      const last = (await payload.find({ collection: 'partners', sort: '-order', limit: 1, depth: 0 })).docs[0]
      p = await payload.create({ collection: 'partners', data: { name, role: name === 'Indibiz' ? 'sponsor' : 'media', logo: media.id, editions: [edition.id], order: (last?.order ?? 0) + 1 } })
      console.log(`ditambahkan ${name}`)
    }
  }
  await payload.update({ collection: 'partners', id: p.id, data: { logoOnDark: dark } })
  console.log(`logo ${name} (${dark})`)
  if (LOGO_DARK[name]) {
    const darkPath = path.join(dir, `mitra-${LOGO_DARK[name]}.png`)
    if (p.logoDark) {
      await payload.update({ collection: 'media', id: typeof p.logoDark === 'object' ? p.logoDark.id : p.logoDark, data: {}, filePath: darkPath, overwriteExistingFiles: true })
    } else {
      const media = await payload.create({ collection: 'media', data: { alt: `Logo ${name} (tema gelap)` }, filePath: darkPath })
      await payload.update({ collection: 'partners', id: p.id, data: { logoDark: media.id } })
    }
    console.log(`logo tema gelap ${name}`)
  }
}
process.exit(0)
