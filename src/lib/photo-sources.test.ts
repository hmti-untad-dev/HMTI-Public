import assert from 'node:assert/strict'
import { test } from 'node:test'

import { photoSources, pickSource } from './photo-sources'

const besar = {
  url: '/api/media/file/A%20B.webp',
  width: 2000,
  height: 3000,
  sizes: { card: { url: '/api/media/file/A%20B-800x1200.webp', width: 800 } },
}

test('foto besar: ukuran kecil dibuat dari versi 800 px, lalu 800 px, lalu asli', () => {
  const s = photoSources(besar)
  assert.deepEqual(s.map((x) => x.w), [256, 384, 640, 800, 2000])
  assert.equal(s[1].src, '/_next/image?url=%2Fapi%2Fmedia%2Ffile%2FA%2520B-800x1200.webp&w=384&q=75')
  assert.equal(s[4].src, besar.url)
})

test('foto kecil tanpa versi 800 px tidak pernah diperbesar', () => {
  assert.deepEqual(photoSources({ url: '/a.webp', width: 472, height: 472, sizes: {} }).map((x) => x.w), [256, 384, 472])
})

test('alamat luar situs dan foto tanpa ukuran memakai berkas asli', () => {
  assert.deepEqual(photoSources({ url: 'https://x.test/a.webp', width: 900, height: 900 }), [{ src: 'https://x.test/a.webp', w: 900 }])
  assert.deepEqual(photoSources({ url: '/a.webp' }), [])
  assert.deepEqual(photoSources(null), [])
})

test('pilih berkas terkecil yang cukup tajam, atau yang terbesar bila tidak ada', () => {
  const s = photoSources(besar)
  assert.equal(pickSource(s, 300)?.w, 384)
  assert.equal(pickSource(s, 800)?.w, 800)
  assert.equal(pickSource(s, 9000)?.w, 2000)
  assert.equal(pickSource([], 300), null)
})
