import type { Metadata } from 'next'
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import { headers } from 'next/headers'
import type { ReactNode } from 'react'

import '@/styles/globals.css'
import { VisitCounter } from '@/components/analytics/VisitCounter'
import { Footer } from '@/components/layout/Footer'
import { MobileTabs } from '@/components/layout/MobileTabs'
import { Navbar } from '@/components/layout/Navbar'
import { BootScreen } from '@/components/boot/BootScreen'
import { TransitionPage } from '@/components/page-transition/page-transition'
import { HeatTrail } from '@/components/layout/HeatTrail'
import { Interactions } from '@/components/layout/Interactions'
import { PixelTransition } from '@/components/layout/PixelTransition'
import { SelectionChip } from '@/components/layout/SelectionChip'
import { WebMcpTools } from '@/components/layout/WebMcpTools'
import { SleepyOverlay } from '@/components/mascot/SleepyOverlay'
import { BackToTop } from '@/components/ui/BackToTop'
import { isCursor } from '@/lib/cursors'
import { getNavData, getSiteSettings } from '@/lib/data'

// Halaman tanpa parameter URL dirender sekali lalu disimpan; data CMS di-cache (getCms di lib/data.ts).
// Keduanya disegarkan otomatis oleh hook Payload (refreshSiteCache di lib/cms-cache.ts) setiap admin menyimpan.
// Bila NEXT_PUBLIC_SITE_URL masih localhost, siteBase membaca header permintaan sehingga halaman tetap dinamis.

// Huruf situs, di-host sendiri oleh next/font saat build. Plus Jakarta Sans (Tokotype, Indonesia) untuk judul dan isi;
// IBM Plex Mono hanya untuk angka, kode, dan data. Dipasang sebagai variabel CSS, dipakai token --font-sans/--font-mono.
const sans = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], style: ['normal', 'italic'], display: 'swap', variable: '--font-jakarta' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap', variable: '--font-plex-mono' })

// Dijalankan sebelum paint: pakai pilihan tersimpan, jika tidak ada ikuti pengaturan sistem.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}})()`

// Tirai pembuka (2 detik, bisa dilewati dengan klik) hanya di beranda dan sekali per sesi browser (sessionStorage.hmtiBooted,
// diisi BootScreen). Tautan langsung ke halaman lain (mis. /kontak dari Instagram) langsung terbuka. Tidak tampil bila gerak dikurangi.
// data-intro dipakai CSS untuk menunda animasi masuk dan tidak pernah berubah; data-boot berubah ke "done" oleh BootScreen.
// Klik/ketuk/tombol/gulir sebelum React selesai hidrasi juga melewati tirai: ditandai html[data-boot-skip] (CSS langsung
// memudarkan tirai), lalu BootScreen menyelesaikannya saat terpasang.
const bootScript = `(function(){var d=document.documentElement;try{if(location.pathname!=='/'||sessionStorage.getItem('hmtiBooted')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.boot='skip';return}d.dataset.boot='running';d.dataset.intro='boot';var ev=['pointerdown','keydown','wheel','touchstart'];var s=function(){d.dataset.bootSkip='1';ev.forEach(function(e){removeEventListener(e,s,true)})};ev.forEach(function(e){addEventListener(e,s,{capture:true,passive:true})})}catch(e){d.dataset.boot='skip'}})()`

const envUrl = process.env.NEXT_PUBLIC_SITE_URL

/**
 * Alamat dasar untuk URL absolut di meta (og:image wajib absolut agar WhatsApp dkk. bisa mengambil gambarnya).
 * Pakai NEXT_PUBLIC_SITE_URL bila sudah diisi domain sungguhan; selain itu ikuti host permintaan, sehingga
 * pratinjau tetap benar lewat tunnel Cloudflare atau domain sementara.
 */
async function siteBase(): Promise<URL> {
  if (envUrl && !/localhost|127\.0\.0\.1/.test(envUrl)) return new URL(envUrl)
  const h = await headers()
  const host = h.get('x-forwarded-host') ?? h.get('host')
  if (!host) return new URL(envUrl || 'http://localhost:3000')
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(host)
  const proto = h.get('x-forwarded-proto')?.split(',')[0] ?? (local ? 'http' : 'https')
  return new URL(`${proto}://${host}`)
}

export async function generateMetadata(): Promise<Metadata> {
  const [settings, base] = await Promise.all([getSiteSettings(), siteBase()])
  const title = [settings.orgName, settings.orgFullName].filter(Boolean).join(' | ') || 'HMTI UNTAD'
  const description = settings.tagline || 'Situs resmi himpunan mahasiswa.'
  return {
    metadataBase: base,
    icons: { icon: '/brand/hmti-logo-192.webp', apple: '/brand/hmti-logo-192.webp' },
    title: { default: title, template: `%s | ${settings.orgName || 'HMTI'}` },
    description,
    // Gambar pratinjau dari opengraph-image.tsx / twitter-image.tsx di folder ini. Judul og sengaja tidak diisi
    // agar aplikasi memakai <title> tiap halaman.
    openGraph: { type: 'website', siteName: settings.orgName || 'HMTI', locale: 'id_ID' },
    twitter: { card: 'summary_large_image' },
  }
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, nav] = await Promise.all([getSiteSettings(), getNavData()])
  return (
    <html lang="id" className={`${sans.variable} ${mono.variable}`} data-scroll-behavior="smooth" data-cursor={isCursor(settings.cursor) && settings.cursor !== 'bawaan' ? settings.cursor : undefined} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <BootScreen />
        {/* Transisi pindah halaman: tirai piksel bertema layar boot menutup lalu membuka halaman baru.
            Semua tautan internal memakai AppLink -> TransitionLink. */}
        <PixelTransition>
          <div className="scroll-progress" aria-hidden="true" />
          <Interactions />
          <HeatTrail />
          <SelectionChip />
          <Navbar orgName={settings.orgName || 'HMTI'} departments={nav.departments} archivedYears={nav.archivedYears} hasReports={nav.hasReports} hasCensus={nav.hasCensus} />
          <MobileTabs />
          <main className="flex-1">
            <TransitionPage>{children}</TransitionPage>
          </main>
          <Footer settings={settings} />
          <BackToTop />
          <SleepyOverlay />
          <WebMcpTools />
        </PixelTransition>
        <VisitCounter />
      </body>
    </html>
  )
}
