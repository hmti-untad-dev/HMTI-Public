import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

const HANDLER = path.resolve('cache-handler.cjs')
const ctx = `{ fs: require('node:fs'), flushToDisk: false, serverDistDir: '/tmp', revalidatedTags: [], maxMemoryCacheSize: 1e6 }`

test('tag yang dibuang proses lain membuat salinan di proses ini kedaluwarsa', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hmti-cache-'))
  process.env.DATA_DIR = dir
  try {
    const Handler = createRequire(import.meta.url)(HANDLER)
    const cache = new Handler({ fs, flushToDisk: false, serverDistDir: dir, revalidatedTags: [], maxMemoryCacheSize: 1e6 })
    const value = { kind: 'FETCH', data: { headers: {}, body: '1', url: '' }, revalidate: 3600 }
    const read = () => cache.get('k', { kind: 'FETCH', tags: ['cms'], softTags: [] })

    await cache.set('k', value, { fetchCache: true, tags: ['cms'] })
    assert.ok(await read(), 'salinan segar terpakai')

    await new Promise((r) => setTimeout(r, 20))
    execFileSync(process.execPath, ['-e', `new (require(${JSON.stringify(HANDLER)}))(${ctx}).revalidateTag(['cms'], { expire: 0 })`], { env: { ...process.env, DATA_DIR: dir } })
    assert.equal(await read(), null, 'salinan lama dibuang')

    await new Promise((r) => setTimeout(r, 20))
    await cache.set('k', value, { fetchCache: true, tags: ['cms'] })
    assert.ok(await read(), 'salinan baru terpakai lagi')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
