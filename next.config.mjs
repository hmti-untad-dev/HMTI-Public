import { fileURLToPath } from 'node:url'

import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Tanpa header "X-Powered-By: Next.js, Payload": tidak perlu mengumumkan perangkat lunak admin.
  poweredByHeader: false,
  // Formulir layanan mengunggah surat (maks. 5 MB, divalidasi di actions/letter.ts); bawaan server action 1 MB.
  experimental: { serverActions: { bodySizeLimit: '6mb' }, globalNotFound: true },
  // Gambar pratinjau tautan membaca aset ini saat server berjalan; tanpa ini tidak ikut ke build standalone (hosting).
  outputFileTracingIncludes: { '/*': ['./src/assets/**/*'] },
  // Suntingan admin langsung tampil walau hosting menjalankan beberapa proses atau menyalakan ulang aplikasi.
  cacheHandler: fileURLToPath(new URL('./cache-handler.cjs', import.meta.url)),
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Situs dan panel admin tidak bisa dibingkai situs lain untuk menjebak klik pengurus.
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        // Berkas media disimpan browser seminggu, jadi pindah halaman tidak mengunduh ulang gambar yang sama.
        source: '/api/media/file/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }],
      },
    ]
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
