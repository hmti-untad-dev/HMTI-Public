import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'

import { PUBLIC_SECTIONS, visitFilterScript } from './analytics'

type Payload = { url: string; referrer?: string; title?: string }
const filter = (payload: Payload): Payload => {
  const win: { hmtiVisitFilter?: (type: string, payload: Payload) => Payload } = {}
  new Function('window', 'location', visitFilterScript)(win, { origin: 'https://hmti-untad.com' })
  return win.hmtiVisitFilter!('event', payload)
}
const o = 'https://hmti-untad.com'

test('daftar bagian publik sama dengan folder halaman situs', () => {
  const dirs = readdirSync(path.join(process.cwd(), 'src/app/(site)'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && !/^[[(_]/.test(d.name))
    .map((d) => d.name)
  assert.deepEqual([...PUBLIC_SECTIONS].sort(), dirs.sort())
})

test('halaman publik tercatat, isi pencarian dan jangkar dibuang kecuali utm', () => {
  assert.equal(filter({ url: `${o}/` }).url, `${o}/`)
  assert.equal(filter({ url: `${o}/galeri/prestasi?tahun=2025#a` }).url, `${o}/galeri/prestasi`)
  assert.equal(filter({ url: `${o}/?utm_source=ig&kode=RAHASIA` }).url, `${o}/?utm_source=ig`)
})

test('alamat tak dikenal (404, admin, salah ketik) disamarkan beserta judulnya', () => {
  const p = filter({ url: `${o}/ruang-salah-ketik`, referrer: '/admin/collections/users/1', title: 'x' })
  assert.equal(p.url, `${o}/tidak-ditemukan`)
  assert.equal(p.referrer, '/tidak-ditemukan')
  assert.equal(p.title, '')
})

test('asal kunjungan dari situs lain tetap ada tanpa isi pencariannya', () => {
  assert.equal(filter({ url: `${o}/`, referrer: 'https://l.instagram.com/?u=abc' }).referrer, 'https://l.instagram.com/')
  assert.equal(filter({ url: `${o}/`, referrer: '' }).referrer, '')
})
