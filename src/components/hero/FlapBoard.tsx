'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { BoardRow } from '@/lib/board'

const PER_PAGE = 3
const PAGE_MS = 7000
const TICK_MS = 55
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-'
const DATE_W = 6
const STATUS_W = 8

/** Deretan keping huruf. Hurufnya disimpan di data-ch agar animasi bisa menggantinya tanpa mengusik React. */
function Tiles({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`flap-tiles ${className}`}>
      {[...text].map((ch, i) => (
        <span key={i} className="flap-t" data-ch={ch} />
      ))}
    </span>
  )
}

function Clock() {
  const [now, setNow] = useState<string | null>(null)
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', hour12: false })
    const tick = () => setNow(fmt.format(new Date()))
    tick()
    const id = window.setInterval(tick, 15_000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <span className="font-mono tabular-nums" suppressHydrationWarning>
      {now ?? '--.--'} WITA
    </span>
  )
}

/**
 * Papan kabar bergaya split-flap (papan jadwal bandara/stasiun) untuk hero beranda.
 * Tiap keping huruf berputar acak lalu berhenti di huruf tujuan, berurutan dari kiri.
 * Halaman berganti tiap 7 detik; berhenti saat kursor/fokus di papan atau saat tombol Jeda ditekan.
 * Dengan prefers-reduced-motion, huruf langsung tampil tanpa putaran.
 */
export function FlapBoard({ rows }: { rows: BoardRow[] }) {
  const pages: BoardRow[][] = []
  for (let i = 0; i < rows.length; i += PER_PAGE) pages.push(rows.slice(i, i + PER_PAGE))
  const [page, setPage] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hold, setHold] = useState(false)
  const list = useRef<HTMLUListElement>(null)

  // Putaran huruf setiap kali halaman tampil.
  useEffect(() => {
    const root = list.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tiles: { el: HTMLElement; to: string; left: number }[] = []
    root.querySelectorAll<HTMLElement>('.flap-row').forEach((row) => {
      row.querySelectorAll<HTMLElement>('.flap-t').forEach((el, col) => {
        const to = el.dataset.to ?? el.dataset.ch ?? ' '
        el.dataset.to = to
        tiles.push({ el, to, left: 2 + Math.floor(col * 0.45) + Math.floor(Math.random() * 4) })
        el.dataset.ch = ' '
      })
    })
    const id = window.setInterval(() => {
      let busy = false
      for (const t of tiles) {
        if (t.left <= 0) continue
        busy = true
        t.left -= 1
        t.el.dataset.ch = t.left === 0 ? t.to : CHARS[Math.floor(Math.random() * CHARS.length)]
        t.el.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-80deg)' }, { transform: 'rotateX(0deg)' }], { duration: TICK_MS + 15 })
      }
      if (!busy) window.clearInterval(id)
    }, TICK_MS)
    return () => {
      window.clearInterval(id)
      for (const t of tiles) t.el.dataset.ch = t.to
    }
  }, [page])

  // Pergantian halaman otomatis.
  useEffect(() => {
    if (pages.length < 2 || paused || hold) return
    const id = window.setTimeout(() => setPage((p) => (p + 1) % pages.length), PAGE_MS)
    return () => window.clearTimeout(id)
  }, [page, paused, hold, pages.length])

  if (!pages.length) return null
  const current = pages[page] ?? pages[0]

  return (
    <section
      aria-label="Papan kabar HMTI"
      className="flap-board"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false)
      }}
    >
      <div className="flap-head">
        <p className="font-semibold text-[#eceef7]">Papan kabar</p>
        <div className="flex items-center gap-3">
          <Clock />
          {pages.length > 1 && (
            <>
              <span className="font-mono tabular-nums" aria-live="polite">
                {page + 1}/{pages.length}
              </span>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-pressed={paused}
                aria-label={paused ? 'Lanjutkan pergantian papan' : 'Jeda pergantian papan'}
                className="flap-btn"
              >
                {paused ? 'Putar' : 'Jeda'}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flap-cols" aria-hidden="true">
        <span>Tanggal</span>
        <span>Kegiatan dan kabar</span>
        <span className="text-right">Status</span>
      </div>

      <ul ref={list} key={page}>
        {Array.from({ length: PER_PAGE }, (_, i) => {
          const r = current[i]
          if (!r)
            return (
              <li key={`kosong-${i}`} className="flap-row" aria-hidden="true">
                <Tiles text={' '.repeat(DATE_W)} className="flap-date" />
                <Tiles text={' '.repeat(12)} className="flap-title" />
                <Tiles text={' '.repeat(STATUS_W)} className="flap-status" />
              </li>
            )
          const live = r.status === 'BERJALAN' || r.status === 'HARI INI' || r.status === 'BESOK'
          return (
            <li key={r.href + r.title}>
              <Link href={r.href} className="flap-row flap-link" data-live={live || undefined}>
                <span className="sr-only">
                  {r.label}: {r.title.toLowerCase()}, {r.date.toLowerCase()}, {r.status.toLowerCase()}
                </span>
                <span aria-hidden="true" className="contents">
                  <Tiles text={r.date.padEnd(DATE_W).slice(0, DATE_W)} className="flap-date" />
                  <span className="flap-title">
                    {r.title.split(/\s+/).map((w, k) => (
                      <Tiles key={k} text={w} />
                    ))}
                  </span>
                  <Tiles text={r.status.padStart(STATUS_W).slice(-STATUS_W)} className="flap-status" />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
