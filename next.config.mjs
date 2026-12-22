import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Formulir layanan mengunggah surat (maks. 5 MB, divalidasi di actions/letter.ts); bawaan server action 1 MB.
  // Hosting memblokir koneksi loopback, jadi loader Turbopack (PostCSS/Sass) dijalankan di worker thread.
  experimental: { serverActions: { bodySizeLimit: '6mb' }, turbopackPluginRuntimeStrategy: 'workerThreads' },
  // Gambar pratinjau tautan membaca aset ini saat server berjalan; tanpa ini tidak ikut ke build standalone (hosting).
  outputFileTracingIncludes: { '/*': ['./src/assets/**/*'] },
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
    ]
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
