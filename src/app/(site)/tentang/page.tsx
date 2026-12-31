import type { Metadata } from 'next'
import Link from '@/components/ui/AppLink'

import { MembershipStats } from '@/components/hero/MembershipStats'
import { LegacySection } from '@/components/legacy/LegacySection'
import { FounderMessages } from '@/components/tentang/FounderMessages'
import { Communities } from '@/components/tentang/Communities'
import { LogoExplorer } from '@/components/tentang/LogoExplorer'
import { MarsPlayer } from '@/components/mars/MarsPlayer'
import { Accordion } from '@/components/ui/Accordion'
import { PolaroidCarousel } from '@/components/ui/PolaroidCarousel'
import { LAB_OBJECTS, VisionScanner } from '@/components/ui/VisionScanner'
import { PageHeader } from '@/components/ui/PageHeader'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { SectionNav } from '@/components/ui/SectionNav'
import {
  ALASAN_PEMBENTUKAN,
  ARSIP_AWAL,
  ASAS,
  DEWAN_EKSEKUTIF,
  INTRO,
  JARGON_AWAL,
  JENJANG,
  LINIMASA_HMTI,
  MARS_BAIT,
  MARS_CUES,
  MARS_JUDUL,
  MARS_PENCIPTA,
  MARS_SELESAI,
  MARS_YOUTUBE,
  MISI_AWAL,
  MISI_GBHO,
  MOTTO,
  NILAI,
  SEJARAH,
  SEJARAH_HMTI_INTRO,
  SEJARAH_JUDUL,
  SIAPA_KAMI,
  STRUKTUR,
  TUJUAN,
  VISI_AWAL,
  VISI_GBHO,
} from '@/content/tentang'
import { COHORTS, KEANGGOTAAN_PER } from '@/content/keanggotaan'
import { aboutFacts } from '@/components/ui/FactStrip'
import { JTI_LINKS } from '@/lib/nav'
import { pad } from '@/lib/format'
import { DocumentList } from '@/components/ui/DocumentList'
import { getActivePeriod, getCommunities, getDocuments, getSiteSettings, mediaOf } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Tentang',
  description: INTRO,
  alternates: { canonical: '/tentang' },
}

const ARSIP_FOTO = ARSIP_AWAL.map(({ id, src, w, h, caption }) => ({ id, caption, photo: { id, preview: src, full: src, width: w, height: h, alt: caption, caption } }))

/** Jumlah orang per jenjang dari buku induk keanggotaan (content/keanggotaan.ts). */
const sum = (k: 'pasif' | 'muda' | 'biasa' | 'demisioner' | 'purna') => COHORTS.reduce((s, c) => s + c[k], 0)
const JUMLAH_JENJANG: Record<string, number> = {
  Pasif: sum('pasif'),
  Muda: sum('muda'),
  Biasa: sum('biasa'),
  Demisioner: sum('demisioner'),
  Purna: sum('purna'),
}
const nf = new Intl.NumberFormat('id-ID')

export default async function AboutPage() {
  const [settings, period, cmsDocs, communities] = await Promise.all([getSiteSettings(), getActivePeriod(), getDocuments(), getCommunities()])

  // Visi-misi periode aktif dari CMS bila diisi; jika tidak, pakai GBHO.
  const visi = period?.vision || VISI_GBHO
  const misi = period?.missions?.length ? period.missions.map((m) => m.text) : MISI_GBHO
  const marsSrc = mediaOf(settings.about?.anthem)?.url ?? '/audio/mars-hmti.mp3'
  const email = settings.contact?.email
  // AD/ART dan GBHO sengaja tidak dipajang; bagian Dokumen hanya muncul bila ada dokumen lain dari CMS.
  const docs = cmsDocs.flatMap((d) => {
    const file = mediaOf(d.file)
    return file?.url && d.type !== 'adart' && d.type !== 'gbho' ? [{ title: d.title, href: file.url, meta: 'PDF' }] : []
  })

  const facts = aboutFacts(period)

  return (
    <>
      <PageHeader dither="punggung" title="Tentang HMTI UNTAD" facts={facts}>
        {INTRO}
      </PageHeader>

      <SectionNav
        items={[
          { id: 'siapa-kami', label: 'Siapa kami' },
          { id: 'sejarah', label: 'Sejarah' },
          { id: 'kepemimpinan', label: 'Kepemimpinan' },
          { id: 'visi-misi', label: 'Visi misi' },
          { id: 'lambang', label: 'Lambang' },
          { id: 'asas-tujuan', label: 'Asas' },
          { id: 'keanggotaan', label: 'Keanggotaan' },
          { id: 'struktur', label: 'Struktur' },
          ...(communities.length ? [{ id: 'komunitas', label: 'Komunitas' }] : []),
          { id: 'mars', label: 'Mars' },
          ...(docs.length ? [{ id: 'dokumen', label: 'Dokumen' }] : []),
          { id: 'jti', label: 'Jurusan' },
        ]}
      />

      <Section id="siapa-kami" title="Siapa kami">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <div className="max-w-2xl space-y-4 text-lg text-ink-muted">
              {SIAPA_KAMI.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
            <div className="mt-8 border-t border-line pt-6">
              <p className="text-xs font-semibold text-ink-muted">Semboyan</p>
              <p className="mt-2 font-display text-3xl font-bold leading-tight text-link sm:text-4xl">{settings.motto || MOTTO}</p>
            </div>
          </div>
          <div>
            <VisionScanner
              src="/brand/lab-informatika.webp"
              alt="Gedung Laboratorium Informatika Universitas Tadulako, tempat sekretariat HMTI UNTAD"
              width={611}
              height={348}
              objects={LAB_OBJECTS}
              caption="Laboratorium Informatika, sekretariat HMTI UNTAD"
            />
            <dl className="grid border-x border-b border-line bg-surface-raised text-sm sm:grid-cols-2">
              <div className="p-4">
                <dt className="text-xs font-semibold text-ink-muted">Sekretariat</dt>
                <dd className="mt-1 font-medium">{settings.contact?.address || 'Laboratorium Informatika, Universitas Tadulako'}</dd>
              </div>
              {email && (
                <div className="border-t border-line p-4 sm:border-l sm:border-t-0">
                  <dt className="text-xs font-semibold text-ink-muted">Email</dt>
                  <dd className="mt-1 break-all font-medium">
                    <a href={`mailto:${email}`} className="text-link hover:underline">
                      {email}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </Section>

      <Section id="sejarah" tone="alt" eyebrow="Sejak 2014" title="Sejarah HMTI UNTAD">
        <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
          <p className="max-w-2xl text-lg text-ink-muted">{SEJARAH_HMTI_INTRO}</p>
          <blockquote className="self-start border-l-2 border-link pl-5">
            <p className="text-sm font-semibold text-ink-muted">Jargon periode pertama</p>
            <p className="mt-2 font-display text-xl font-bold">{JARGON_AWAL}</p>
            <p className="mt-1 font-display text-xl font-bold text-link">{MOTTO}</p>
          </blockquote>
        </div>

        <FounderMessages className="mt-12" />

        <Accordion
          className="mt-12"
          items={[
            {
              id: 'linimasa',
              title: 'Rantai sejarah HMTI',
              meta: `${LINIMASA_HMTI.length} tonggak, ${LINIMASA_HMTI[0].date} sampai ${LINIMASA_HMTI[LINIMASA_HMTI.length - 1].date}`,
              content: (
                <Reveal as="ol" stagger className="timeline mt-4">
                  {LINIMASA_HMTI.map((t) => (
                    <li key={t.date + t.title} className="timeline-item" data-key={t.key ? 'true' : undefined}>
                      <p className="text-sm font-semibold text-link">{t.date}</p>
                      <h4 className="mt-1 font-display text-lg font-semibold">{t.title}</h4>
                      <p className="mt-1 max-w-2xl text-ink-muted">{t.text}</p>
                      {t.images && (
                        <div className="mt-4 flex flex-wrap items-end gap-4">
                          {t.images.map((img) => (
                            <figure key={img.src} className="cv-frame border border-line bg-surface-raised p-2">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={img.src} alt={img.alt} width={img.w} height={img.h} loading="lazy" decoding="async" className="h-28 w-auto object-contain sm:h-32" />
                            </figure>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </Reveal>
              ),
            },
            {
              id: 'alasan',
              title: 'Mengapa HMTI dibentuk',
              meta: `${ALASAN_PEMBENTUKAN.length} alasan dari angkatan pertama`,
              content: (
                <ol className="max-w-3xl list-decimal space-y-2 pl-5 text-ink-muted">
                  {ALASAN_PEMBENTUKAN.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ol>
              ),
            },
            {
              id: 'visi-awal',
              title: 'Visi dan misi periode pertama',
              meta: '2014',
              content: (
                <div className="max-w-3xl text-ink-muted">
                  <p>
                    <span className="font-medium text-ink">Visi.</span> {VISI_AWAL}
                  </p>
                  <p className="mt-3 font-medium text-ink">Misi.</p>
                  <ol className="mt-1 list-decimal space-y-1 pl-5">
                    {MISI_AWAL.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ol>
                </div>
              ),
            },
            {
              id: 'prodi',
              title: SEJARAH_JUDUL,
              meta: 'Berdiri 16 April 2012',
              content: (
                <div className="max-w-3xl space-y-3 text-ink-muted">
                  {SEJARAH.map((p) => (
                    <p key={p.slice(0, 24)}>{p}</p>
                  ))}
                </div>
              ),
            },
          ]}
        />

        <div className="mt-14">
          <h3 className="font-display text-xl font-semibold">Arsip kegiatan 2014–2016</h3>
          <p className="mt-1 text-sm text-ink-muted">Penerimaan anggota, Dies Natalis pertama, bakti sosial, Mubes pertama, dan Latihan Kepemimpinan. Geser untuk melihat semua.</p>
          <div className="mt-4">
            <PolaroidCarousel photos={ARSIP_FOTO} label="Arsip kegiatan HMTI 2014–2016" />
          </div>
        </div>
      </Section>

      <LegacySection id="kepemimpinan" />

      <Section id="visi-misi" tone="alt" title="Visi dan Misi">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-ink-muted">Visi</h3>
            <p className="mt-3 font-display text-3xl font-semibold italic leading-snug tracking-tight sm:text-4xl">{visi}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink-muted">Misi</h3>
            <ol className="mt-3 divide-y divide-line border-y border-line">
              {misi.map((m, i) => (
                <li key={m} className="flex gap-4 py-4">
                  <span className="font-mono text-sm font-semibold tabular-nums text-link">{pad(i + 1)}</span>
                  <span className="text-lg">{m}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      <Section id="lambang" title="Makna lambang">
        <LogoExplorer />
      </Section>

      <Section id="asas-tujuan" tone="alt" title="Asas dan tujuan">
        <h3 className="text-sm font-semibold text-ink-muted">Asas</h3>
        <ol className="mt-3 grid border border-line bg-surface-raised sm:grid-cols-3">
          {ASAS.map((a, i) => (
            <li key={a} className={`p-6 ${i ? 'border-t border-line sm:border-l sm:border-t-0' : ''}`}>
              <span className="font-mono text-xs text-link">{pad(i + 1)}</span>
              <p className="mt-3 font-display text-xl font-bold leading-snug sm:text-2xl">{a}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div>
            <h3 className="font-display text-xl font-semibold">Maksud dan tujuan</h3>
            <ol className="mt-4 divide-y divide-line border-y border-line">
              {TUJUAN.map((t, i) => (
                <li key={t} className="flex gap-4 py-4">
                  <span className="pt-0.5 font-mono text-sm text-link">{pad(i + 1)}</span>
                  <span className="text-ink-muted">{t}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="font-display text-xl font-semibold">Nilai aktivitas</h3>
            <p className="mt-1 text-sm text-ink-muted">Nilai yang mendasari setiap kegiatan HMTI UNTAD.</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {NILAI.map((n) => (
                <li key={n} className="border border-line bg-surface-raised px-3 py-1.5 text-sm">
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section id="keanggotaan" title="Jenjang keanggotaan">
        <p className="max-w-2xl text-ink-muted">
          Keanggotaan HMTI UNTAD berjenjang, dari pengenalan himpunan sampai lulus. Angka di tiap jenjang berasal dari buku
          induk keanggotaan per {KEANGGOTAAN_PER}.
        </p>
        <Reveal as="ol" stagger className="mt-10 grid md:grid-cols-5 md:gap-6">
          {JENJANG.map((j, i) => {
            const n = JUMLAH_JENJANG[j.name]
            return (
              <li key={j.name} className="relative pb-8 pl-14 last:pb-0 md:pb-0 md:pl-0 md:pt-14">
                {i < JENJANG.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-5 top-10 w-px bg-line md:bottom-auto md:left-10 md:right-[-1.5rem] md:top-5 md:h-px md:w-auto"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 grid size-10 place-items-center border border-line bg-surface-raised font-mono text-sm text-link"
                >
                  {pad(i + 1)}
                </span>
                <h3 className="pt-1.5 font-display text-xl font-semibold md:pt-0">{j.name}</h3>
                {n != null && (
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-link">
                    {nf.format(n)} orang
                  </p>
                )}
                <p className="mt-2 text-sm text-ink-muted">{j.text}</p>
              </li>
            )
          })}
        </Reveal>
        <div className="mt-12">
          <MembershipStats numbers={false} />
        </div>
      </Section>

      <Section id="struktur" tone="alt" title="Struktur organisasi">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <article className="flex flex-col border border-brand bg-surface-raised p-6 sm:p-8">
            <p className="text-xs font-semibold text-link">Badan pelaksana</p>
            <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{DEWAN_EKSEKUTIF.name}</h3>
            <p className="mt-3 text-ink-muted">{DEWAN_EKSEKUTIF.text}</p>
            <p className="mt-6 text-sm font-medium">Terdiri dari</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {DEWAN_EKSEKUTIF.members.map((m) => (
                <li key={m} className="border border-line bg-surface px-3 py-1.5 text-sm">
                  {m}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <Link
                href={DEWAN_EKSEKUTIF.href}
                className="inline-flex min-h-11 items-center gap-2 bg-brand px-5 text-sm font-medium text-on-brand transition-colors hover:bg-brand-strong"
              >
                {DEWAN_EKSEKUTIF.cta}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
          <Reveal as="ul" stagger className="grid gap-4">
            {STRUKTUR.map((s) => (
              <li key={s.name} className="border border-line bg-surface-raised p-5 sm:p-6">
                <p className="text-xs font-semibold text-link">{s.relation}</p>
                <h3 className="mt-2 font-display text-lg font-semibold">
                  {s.name}
                  {s.short && <span className="font-normal text-ink-muted"> ({s.short})</span>}
                </h3>
                <p className="mt-1.5 text-sm text-ink-muted">{s.text}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </Section>

      {communities.length > 0 && (
        <Section id="komunitas" title="Komunitas binaan">
          <p className="-mt-2 mb-8 max-w-2xl text-ink-muted">
            Unit kegiatan semi-otonom dalam koordinasi HMTI UNTAD, wadah minat dan bakat mahasiswa dengan struktur kerja sendiri.
          </p>
          <Communities />
        </Section>
      )}

      <Section id="mars" title={MARS_JUDUL}>
        <MarsPlayer src={marsSrc} title={MARS_JUDUL} composer={MARS_PENCIPTA} youtube={MARS_YOUTUBE} bait={MARS_BAIT} cues={MARS_CUES} end={MARS_SELESAI} />
      </Section>

      {docs.length > 0 && (
        <Section id="dokumen" tone="alt" title="Dokumen">
          <DocumentList docs={docs} />
        </Section>
      )}

      <Section id="jti" tone={docs.length ? undefined : "alt"} title="Jurusan dan program studi">
        <p className="max-w-2xl text-lg text-ink-muted">
          Jurusan Teknologi Informasi, Fakultas Teknik, menaungi program studi S1 Teknik Informatika dan S1 Sistem Informasi. HMTI UNTAD
          adalah himpunan mahasiswa S1 Teknik Informatika, sedangkan Sistem Informasi punya himpunan sendiri sejak 2026. Informasi
          akademik resmi seperti kurikulum, dosen, dan fasilitas ada di situs jurusan.
        </p>
        <Reveal as="ul" stagger className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {JTI_LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="dither flex min-h-14 items-center justify-between gap-3 overflow-hidden rounded-card border border-line bg-surface-raised px-5 py-3 text-ink transition-colors hover:border-brand"
              >
                <span>{l.label}</span>
                <span aria-hidden="true" className="text-ink-muted">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </Reveal>
      </Section>
    </>
  )
}
