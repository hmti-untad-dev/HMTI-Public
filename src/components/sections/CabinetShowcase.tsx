'use client'

import { useMemo, useRef, useState } from 'react'

import { type Focus, focusCrop } from '@/lib/focus'
import { pad } from '@/lib/format'
import { groupLayout } from '@/lib/group-photo'
import type { PhotoSource } from '@/lib/photo-sources'
import { PixelPortrait } from '../ui/PixelPortrait'
import { GroupSpotlight } from './GroupSpotlight'
import { periodYears } from '@/lib/period-years'

export type ShowcaseMember = {
  id: number
  name: string
  role: string
  photoUrl: string | null
  /** Sidik foto (lib/group-photo): pengurus dengan sidik sama berbagi satu foto bersama. */
  photoKey: string | null
  photoSize: { w: number; h: number } | null
  photoSources: PhotoSource[]
  focus: Focus | null
  instagram: string | null
  /** Foto sudah berupa poster bernama: teks bawaan tidak ditumpuk di atasnya. */
  poster: boolean
}

export type ShowcaseGroup = {
  key: string
  label: string
  title: string
  members: ShowcaseMember[]
}

type Props = {
  orgName: string
  year: number
  groups: ShowcaseGroup[]
}

/** Potret persegi kecil untuk daftar semua pengurus; memakai fokus foto yang sama dengan poster besar. */
function Thumb({ m }: { m: ShowcaseMember }) {
  if (!m.photoUrl) {
    const initials = m.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('')
    return (
      <span className="flex size-full items-center justify-center bg-surface-alt font-display text-2xl font-bold text-ink-muted" aria-hidden="true">
        {initials}
      </span>
    )
  }
  const crop = m.photoSize ? focusCrop(m.photoSize.w, m.photoSize.h, 100, 100, m.poster ? null : m.focus) : null
  // Lebar gambar mengikuti perbesaran fokus: foto bersama yang diperbesar butuh berkas lebih lebar.
  const scale = (crop?.dw ?? 100) / 100
  // Kotak kecil: 800 px sudah cukup, berkas asli hanya untuk poster besar.
  const tile = m.photoSources.filter((s) => s.w <= 800)
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      srcSet={tile.length ? tile.map((s) => `${s.src} ${s.w}w`).join(', ') : undefined}
      sizes={`(min-width: 1024px) ${Math.round(190 * scale)}px, (min-width: 640px) ${Math.round(24 * scale)}vw, ${Math.round(46 * scale)}vw`}
      src={m.photoUrl}
      alt=""
      loading="lazy"
      decoding="async"
      className={crop ? 'absolute max-w-none' : 'size-full object-cover object-top'}
      style={crop ? { width: `${crop.dw}%`, height: `${crop.dh}%`, left: `${crop.dx}%`, top: `${crop.dy}%` } : undefined}
    />
  )
}

function instagramUrl(handle: string) {
  return handle.startsWith('http') ? handle : `https://instagram.com/${handle.replace(/^@/, '')}`
}

/**
 * Tampilan kepengurusan gaya editorial gelap: tab grup, poster besar di kiri,
 * daftar nama di kanan, penomoran "VOL. n / total". Semua data datang dari CMS lewat props.
 * Ubah warna lewat token `--color-night-*` di src/styles/tokens.css.
 */
export function CabinetShowcase({ orgName, year, groups }: Props) {
  const [groupKey, setGroupKey] = useState(groups[0]?.key)
  const [index, setIndex] = useState(0)
  const top = useRef<HTMLDivElement>(null)

  const flat = useMemo(() => groups.flatMap((g) => g.members.map((m) => ({ ...m, groupKey: g.key }))), [groups])
  const total = flat.length
  const group = groups.find((g) => g.key === groupKey) ?? groups[0]
  const members = group?.members ?? []
  const current = members[Math.min(index, members.length - 1)]
  const globalIndex = current ? flat.findIndex((m) => m.id === current.id) + 1 : 0

  // Foto bersama: pengurus lain di periode ini dengan foto yang sama dan wajah yang sudah ditandai.
  const shared = useMemo(() => {
    if (!current?.photoKey || !current.photoSize || !current.focus || current.poster) return null
    const same = flat.filter((m) => m.photoKey === current.photoKey && m.focus && !m.poster)
    if (same.length < 2) return null
    return groupLayout(same, current.photoSize.w, current.photoSize.h)
  }, [flat, current])

  function pick(id: number) {
    const target = flat.find((m) => m.id === id)
    if (!target) return
    const targetGroup = groups.find((g) => g.key === target.groupKey)
    setGroupKey(target.groupKey)
    setIndex(targetGroup ? targetGroup.members.findIndex((m) => m.id === id) : 0)
  }

  /** Dari daftar semua pengurus: tampilkan orangnya di poster lalu gulir ke atas. */
  function show(id: number) {
    pick(id)
    top.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  }

  function selectGroup(key: string) {
    setGroupKey(key)
    setIndex(0)
  }

  function step(delta: number) {
    if (total === 0 || !current) return
    const next = (globalIndex - 1 + delta + total) % total
    const target = flat[next]
    setGroupKey(target.groupKey)
    const targetGroup = groups.find((g) => g.key === target.groupKey)
    setIndex(targetGroup ? targetGroup.members.findIndex((m) => m.id === target.id) : 0)
  }

  if (!group || !current) return null

  return (
    <section className="bg-surface text-ink" aria-label={`Pengurus ${orgName} ${periodYears(year)}`}>
      <div className="mx-auto w-full max-w-site px-4 py-10 sm:px-6">
        <div ref={top} className="scroll-mt-20" />
        <div className="flex items-center justify-between border-b border-line pb-4 text-sm font-semibold">
          <p>
            <span className="font-bold text-ink">{orgName}</span>
            <span className="ml-3 text-ink-muted">— Pengurus Kabinet {periodYears(year)}</span>
          </p>
          <p className="text-ink-muted">
            Vol. {pad(globalIndex)} / {pad(total)}
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl">
              Wajah di balik
              <br />
              <em className="text-link">{orgName.split(' ')[0]}</em> <span className="whitespace-nowrap">{periodYears(year)}.</span>
            </h2>

            {/* Poster */}
            <figure className="relative mt-8 aspect-[4/5] overflow-hidden border border-line bg-scrim">
              <PixelPortrait
                src={current.photoUrl}
                sources={current.photoSources}
                size={current.photoSize}
                name={current.name}
                // Foto bersama: berpindah orang hanya memindah sorotan, foto tidak dimuat ulang.
                replayKey={shared ? (current.photoKey ?? current.id) : current.id}
                focus={shared ? shared.focus : current.focus}
              />
              {!current.poster && <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-scrim/90 via-transparent to-scrim/30" />}
              {shared && <GroupSpotlight spots={shared.spots} currentId={current.id} onPick={pick} />}
              {!current.poster && (
                <>
                  <p className="pointer-events-none absolute left-9 top-8 font-mono text-xs tracking-widest text-white/85">
                    <span className="text-lg">/ {pad(globalIndex)}</span>
                  </p>
                  <p className="pointer-events-none absolute right-9 top-8 max-w-[60%] bg-scrim/70 px-3 py-1.5 text-sm font-semibold text-white">
                    {shared ? (
                      <>
                        Foto bersama<span className="hidden sm:inline"> · {shared.spots.length} orang</span>
                      </>
                    ) : (
                      current.role
                    )}
                  </p>
                  <figcaption className="pointer-events-none absolute inset-x-9 bottom-8">
                    <p className="font-display text-4xl font-bold leading-none tracking-tight text-white sm:text-5xl">{current.name}</p>
                    <p className="mt-2 text-sm font-semibold text-white/75">{group.title}</p>
                  </figcaption>
                </>
              )}
            </figure>
          </div>

          <div className="flex flex-col">
            <div role="tablist" aria-label="Kelompok pengurus" className="flex flex-wrap gap-2 lg:justify-end">
              {groups.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  role="tab"
                  aria-selected={g.key === group.key}
                  onClick={() => selectGroup(g.key)}
                  className={`border px-4 py-2 text-sm font-semibold transition-colors ${
                    g.key === group.key
                      ? 'border-ink bg-ink text-surface'
                      : 'border-line text-ink hover:border-night-muted'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="mt-6 border-t border-line pt-6">
              <p className="text-sm font-semibold text-ink-muted">{group.label}</p>
              <h3 className="mt-2 font-display text-3xl font-bold tracking-tight">{group.title}</h3>
              <p className="mt-1 text-sm text-ink-muted">{members.length} pengurus</p>
            </div>

            <ol className="mt-6 border-t border-line">
              {members.map((m, i) => {
                const active = i === index
                return (
                  <li key={m.id} className="border-b border-line">
                    <div className={`flex items-center gap-2 transition-colors ${active ? 'bg-ink text-surface' : 'hover:bg-surface-alt'}`}>
                      <button
                        type="button"
                        onClick={() => setIndex(i)}
                        aria-current={active ? 'true' : undefined}
                        className="flex flex-1 items-center gap-6 px-3 py-4 text-left"
                      >
                        <span className={`w-8 font-mono text-sm tabular-nums ${active ? 'text-surface' : 'text-ink-muted'}`}>{pad(i + 1)}</span>
                        <span className="flex-1">
                          <span className={`block text-lg ${active ? 'font-semibold text-surface' : 'text-ink'}`}>{m.name}</span>
                          <span className={`block text-sm ${active ? 'text-surface/80' : 'text-ink-muted'}`}>{m.role}</span>
                        </span>
                        {active && <span className="hidden text-xs font-semibold text-surface/80 sm:block">Sedang tampil</span>}
                      </button>
                      {m.instagram && (
                        <a
                          href={instagramUrl(m.instagram)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Instagram ${m.name}`}
                          className={`mr-2 flex size-10 items-center justify-center border ${active ? 'border-surface/60 text-surface hover:border-surface' : 'border-line text-ink hover:border-ink'}`}
                        >
                          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                            <rect x="3" y="3" width="18" height="18" rx="5" />
                            <circle cx="12" cy="12" r="4" />
                            <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
                          </svg>
                        </a>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>

            <div className="mt-auto flex items-center gap-4 pt-8">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Pengurus sebelumnya"
                className="flex size-12 items-center justify-center border border-line transition-colors hover:border-ink hover:bg-surface-alt"
              >
                ←
              </button>
              <div className="flex flex-1 flex-wrap gap-1" aria-hidden="true">
                {flat.map((m, i) => (
                  <span key={m.id} className={`h-0.5 w-4 ${i + 1 === globalIndex ? 'bg-link' : 'bg-line'}`} />
                ))}
              </div>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Pengurus berikutnya"
                className="flex size-12 items-center justify-center border border-line transition-colors hover:border-ink hover:bg-surface-alt"
              >
                →
              </button>
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-line pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-display text-2xl font-bold sm:text-3xl">Semua pengurus</h3>
            <p className="text-sm text-ink-muted">{total} orang. Pilih foto untuk menampilkannya di atas.</p>
          </div>
          <div className="mt-8 space-y-10">
            {groups.map((g) => (
              <section key={g.key} aria-label={g.title}>
                <div className="flex items-baseline gap-3 border-b border-line pb-2">
                  <h4 className="text-sm font-semibold text-link">{g.title}</h4>
                  <span className="font-mono text-xs text-ink-muted">{pad(g.members.length)}</span>
                </div>
                <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-6">
                  {g.members.map((m) => {
                    const on = m.id === current.id
                    return (
                      <li key={m.id}>
                        <button
                          type="button"
                          onClick={() => show(m.id)}
                          aria-current={on ? 'true' : undefined}
                          className="group block w-full text-left"
                        >
                          <span className={`relative block aspect-square overflow-hidden border bg-scrim transition-colors ${on ? 'border-link' : 'border-line group-hover:border-ink'}`}>
                            <Thumb m={m} />
                            {on && <span className="absolute left-0 top-0 bg-link px-1.5 py-0.5 text-xs font-semibold text-surface">Tampil</span>}
                          </span>
                          <span className="mt-2 block text-sm font-semibold leading-snug group-hover:text-link">{m.name}</span>
                          <span className="block text-xs text-ink-muted">{m.role}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
