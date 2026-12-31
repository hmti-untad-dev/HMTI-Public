import { getActivePeriod, getCabinet, getHeroPhotos, getSiteSettings } from '@/lib/data'
import { MOTTO } from '@/content/tentang'
import { type MottoLine, PixelMotto, type Tone } from '../hero/PixelMotto'
import { PhotoRails, PhotoStrip } from '../hero/PhotoCollage'
import { Button } from '../ui/Button'
import { Container } from '../ui/Container'
import { DitherField } from '../ui/DitherField'
import { MembershipStats } from '../hero/MembershipStats'

/**
 * Susun jargon menjadi baris bergaya kode: kata pendamping pendek (We, A, the, …) abu berongga, kata utama
 * berwarna teks, dan kata terakhir biru. Jargon bawaan dipecah We Make / A Better / Future.
 */
const SMALL = new Set(['we', 'a', 'an', 'the', 'to', 'of', 'and', 'kami', 'yang', 'dan'])
function toLines(motto: string): MottoLine[] {
  const words = motto.trim().split(/\s+/)
  const tone = (wd: string, last: boolean): Tone => (last ? 'link' : SMALL.has(wd.toLowerCase()) ? 'dim' : 'ink')
  const rows = words.length === 5 ? [words.slice(0, 2), words.slice(2, 4), words.slice(4)] : (() => {
    const per = Math.ceil(words.length / 3)
    const out: string[][] = []
    for (let i = 0; i < words.length; i += per) out.push(words.slice(i, i + per))
    return out
  })()
  return rows.map((row, r) => ({ words: row.map((wd, k) => ({ text: wd, tone: tone(wd, r === rows.length - 1 && k === row.length - 1) })) }))
}

/**
 * Hero beranda: jargon HMTI sebagai tipografi piksel interaktif (PixelMotto) diapit rel foto kegiatan ber-dither dan stiker (PhotoRails/PhotoStrip),
 * lalu "HMTI dalam angka" (MembershipStats: data per angkatan dari content/keanggotaan.ts + pengurus aktif dari CMS).
 */
export async function Hero() {
  const [settings, period, photos] = await Promise.all([getSiteSettings(), getActivePeriod(), getHeroPhotos()])
  const cabinet = await getCabinet(period)
  const motto = settings.motto || MOTTO
  // Sub-judul dari admin: baris pertama memperkenalkan, baris berikutnya ajakan kecil di atas tombol.
  const [intro, ...invite] = (settings.hero?.subheadline || settings.tagline || '').split('\n').map((t) => t.trim()).filter(Boolean)
  return (
    <section className="hero relative isolate overflow-clip border-b border-line bg-surface-alt lg:border-b-0" data-pause-offscreen>
      {/* Satu layar CRT untuk semua lapisan: garis pindainya diam walau ombaknya bergerak. */}
      <div data-dither-group className="crt pointer-events-none absolute inset-0 -z-10">
        <DitherField shape="naik" reveal className="inset-x-0 bottom-0 h-72 lg:hidden" />
        {/* Desktop: cahaya yang lebih tinggi, lalu ombak berlapis yang bergerak beda kecepatan saat digulir dan larut ke
            Tentang Kami (CSS .hero-layer di globals.css). */}
        <DitherField shape="terbit" reveal className="inset-x-0 bottom-0 hidden h-[46rem] lg:block" />
        <DitherField shape="lapis1" reveal className="hero-layer hero-layer-1 inset-x-0 hidden lg:block" />
        <DitherField shape="lapis2" reveal className="hero-layer hero-layer-2 inset-x-0 hidden lg:block" />
        <DitherField shape="lapis3" reveal className="hero-layer hero-layer-3 inset-x-0 hidden lg:block" />
      </div>
      <DitherField shape="tutup" solid className="inset-x-0 bottom-0 hidden h-28 lg:block" />
      <div className="relative">
        <PhotoRails photos={photos} label={settings.orgName || 'HMTI UNTAD'} />
        <Container className="hero-scroll relative pb-10 pt-12 sm:pt-16 lg:flex lg:min-h-[44rem] lg:items-center lg:justify-center lg:py-20">
          <div data-enter className="hero-center flex flex-col items-center text-center">
            <p className="text-sm font-semibold text-link">{settings.orgName || 'HMTI UNTAD'}</p>
            <PixelMotto lines={toLines(motto)} className="mt-5 w-fit text-left" />
            {/* h1 = nama himpunan (dibaca mesin pencari); jargon di atasnya tetap yang terbesar secara visual. */}
            <h1 className="mt-7 max-w-2xl text-balance font-display text-xl font-semibold leading-snug sm:text-2xl">{settings.orgFullName || 'Himpunan Mahasiswa Teknik Informatika'}</h1>
            {intro && <p className="mt-3 max-w-xl text-base sm:text-lg">{intro}</p>}
            {invite.length > 0 && <p className="mt-8 text-sm text-ink-muted">{invite.join(' ')}</p>}
            <div className={`${invite.length > 0 ? 'mt-3' : 'mt-6'} flex flex-wrap justify-center gap-3`}>
              <Button href={settings.hero?.ctaHref || '/tentang'}>{settings.hero?.ctaLabel || 'Kenali Kami'}</Button>
              <Button href="/layanan" variant="outline">
                Ajukan Layanan
              </Button>
            </div>
          </div>
          <div className="mt-10 lg:hidden">
            <PhotoStrip photos={photos} label={settings.orgName || 'HMTI UNTAD'} />
          </div>
        </Container>
      </div>

      <Container className="relative pb-14 lg:pb-52">
        <MembershipStats pengurus={cabinet.total} pengurusYear={period?.year} chart={false} />
      </Container>
    </section>
  )
}
