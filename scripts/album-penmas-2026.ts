/**
 * Sekali jalan: `npx payload run scripts/album-penmas-2026.ts` (hentikan server dulu).
 * Foto PenMas di Desa Lampo sudah ada di galeri program PenMas, tapi belum punya album sehingga tidak tampil di Galeri.
 * Skrip ini mengisi album contoh PenMas dengan foto yang sama (sampul program di depan), lalu menautkannya ke edisi 2026.
 * Tidak mengunggah ulang file. Aman diulang.
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'

const id = (v: unknown) => (typeof v === 'object' && v ? (v as { id: number }).id : (v as number))
const payload = await getPayload({ config })
const program = (await payload.find({ collection: 'programs', where: { slug: { equals: 'penmas' } }, limit: 1, depth: 0 })).docs[0]
if (!program) throw new Error('Program PenMas tidak ditemukan')

const cover = program.cover ? id(program.cover) : undefined
const coverMedia = cover ? await payload.findByID({ collection: 'media', id: cover, depth: 0 }) : undefined
const photos = [
  ...(cover ? [{ image: cover, caption: coverMedia?.alt?.replace(/^PenMas di Desa Lampo: /, '') ?? 'Tim PenMas di lapangan Desa Lampo' }] : []),
  ...(program.gallery ?? []).filter((g) => id(g.image) !== cover).map((g) => ({ image: id(g.image), caption: g.caption ?? '' })),
]

const data = { title: 'PenMas di Desa Lampo 2026', slug: 'penmas-2026', year: 2026, cover: cover ?? photos[0]?.image, photos }
const existing = (await payload.find({ collection: 'albums', where: { slug: { in: ['penmas-2026', 'album-contoh-2'] } }, limit: 1, depth: 0 })).docs[0]
const album = existing ? await payload.update({ collection: 'albums', id: existing.id, data }) : await payload.create({ collection: 'albums', data })

const edition = (await payload.find({ collection: 'editions', where: { and: [{ program: { equals: program.id } }, { title: { equals: 'Pengabdian Masyarakat 2026' } }] }, limit: 1, depth: 0 })).docs[0]
if (edition) await payload.update({ collection: 'editions', id: edition.id, data: { album: album.id, ...(edition.cover ? {} : { cover: data.cover }) } })
console.log(`Album "${album.title}": ${photos.length} foto${edition ? ', tertaut ke edisi PenMas 2026' : ''}.`)
process.exit(0)
