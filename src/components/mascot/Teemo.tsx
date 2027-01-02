'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'

import { advance, type Cat, drop, greet, hold, pet, poke, runTo, SPRITE, START, view } from '@/lib/teemo'
// Dimuat bersama halaman, bukan saat diklik: potongan kode lama hilang tiap situs diperbarui, dan tab yang masih terbuka gagal membukanya.
import { SecretCredits } from './SecretCredits'

const DUCK_LINES = [
  'Kwek! Coba jelaskan kodemu ke aku.',
  'Kwek. Sudah cek console.log?',
  'Kwek! Titik koma ketinggalan?',
  'Kwek… restart dulu, siapa tahu.',
  'Kwek! Commit dulu sebelum ubah besar.',
]
const CELL = 2 // px layar per piksel gambar
const WIDTH = SPRITE.lebar * CELL
const EDGE = 26 // ruang kosong di kiri dan kanan sprite; boleh keluar lintasan supaya badannya rata dengan teks
const DUCK_X = 118
const DUCK_W = 36
const GRIP = { x: 38 * CELL, y: (SPRITE.tinggi - 31) * CELL } // titik pegang di dada pose tergantung: dari kiri, dari bawah
const DRAG_DISTANCE = 6 // px sebelum tekanan dianggap seretan, bukan klik
const PET_DISTANCE = 260 // px gerakan kursor di atas Teemo sampai ia merasa dielus
const NEAR = 120 // px dari badan Teemo; lebih dekat dari ini ia menunggu
const LOOK_MS = 2500 // lama ia melirik setelah kursor berhenti

type Heart = { id: number; x: number }
type Say = { text: string; from: 'teemo' | 'bebek'; right?: boolean; side?: boolean }

/**
 * Teemo di footer: berjalan di garis atas hak cipta, ditemani bebek karet. Perilakunya di lib/teemo.ts.
 * - Dibiarkan: duduk, menoleh, berjalan, bermain benang, meregang, atau menguap lalu tidur.
 * - Matanya melirik ke arah kursor; didekati kursor atau fokus keyboard ia berhenti berjalan, supaya mudah disapa.
 * - Dielus (gerakkan kursor bolak-balik di atasnya): memejam, hati beterbangan.
 * - Klik/Enter: melompat dan mengeong. Disapa lima kali: kredit rahasia pembuat situs terbuka (SecretCredits).
 * - Diseret: terangkat dengan tangan terentang, ke mana saja. Digoyang: bulunya mengembang.
 *   Dilepas: jatuh ke garis footer, berjalan pulang ke posnya, lalu mandi menjilat bulu sebelum duduk lagi.
 * - Bebek diklik: memberi tips debugging, dan Teemo berlari menghampirinya.
 * Waktu hanya berjalan saat Teemo terlihat. Gerak dikurangi: ia duduk diam, sapaan dan kredit tetap berfungsi.
 * `data-teemo` di <html> menyembunyikannya selama ia tampil di TeemoEyes atau SleepyOverlay. Tertangkap di TeemoEyes: event `teemo:pulang` memanggilnya.
 */
export function Teemo({ className = '' }: { className?: string }) {
  const [line, setLine] = useState<Say | null>(null)
  const [hearts, setHearts] = useState<Heart[]>([])
  const [squeak, setSqueak] = useState(false)
  const [secret, setSecret] = useState(false)
  const cat = useRef<Cat>({ ...START, x: -EDGE })
  const greeted = useRef(0)
  const quacked = useRef(0)
  const timer = useRef<number | undefined>(undefined)
  const stroke = useRef({ dist: 0, x: 0, y: 0 })
  const heartId = useRef(0)
  const grip = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null)
  const dragged = useRef(false)
  const reduced = useRef(false)
  const talking = useRef(false)
  const root = useRef<HTMLDivElement>(null)
  const mover = useRef<HTMLDivElement>(null)
  const sprite = useRef<HTMLSpanElement>(null)

  const max = () => Math.max(-EDGE, (root.current?.clientWidth ?? 0) - WIDTH + EDGE)

  const say = (text: string, from: Say['from'], ms: number, side = false) => {
    setLine({ text, from, side, right: from === 'teemo' && cat.current.x > max() / 2 })
    talking.current = true
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setLine(null)
      talking.current = false
    }, ms)
  }

  const sayRef = useRef(say)
  useEffect(() => {
    sayRef.current = say
  })

  useEffect(() => {
    const box = root.current
    const move = mover.current
    const art = sprite.current
    if (!box || !move || !art) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    reduced.current = still
    const pointer = { x: 0, y: 0, at: -Infinity, mouse: false }
    let raf = 0
    let last = 0
    let shown = ''

    const draw = (now: number) => {
      const c = cat.current
      const r = box.getBoundingClientRect()
      const dx = pointer.x - (r.left + c.x + WIDTH / 2)
      const look = now - pointer.at < LOOK_MS && Math.abs(dx) > 30 ? (dx < 0 ? -1 : 1) : 0
      const v = view(c, look)
      const key = `${v.anim}${v.frame}${v.flip}`
      if (key !== shown) {
        shown = key
        art.style.backgroundPosition = `${-v.frame * WIDTH}px ${-SPRITE.anim[v.anim].baris * SPRITE.tinggi * CELL}px`
        art.style.transform = `translateY(${-v.lift * CELL}px) scaleX(${v.flip ? -1 : 1})`
      }
      move.style.transform = `translate(${Math.round(c.x / CELL) * CELL}px, ${-Math.round(c.y / CELL) * CELL}px)`
      return Math.hypot(dx, pointer.y - (r.bottom - 50))
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      // Tab yang baru dibuka lagi tidak mengejar waktu yang terlewat.
      const dt = Math.min(64, now - last)
      last = now
      if (grip.current?.moved) {
        const r = box.getBoundingClientRect()
        const x = Math.max(-r.left - EDGE, Math.min(document.documentElement.clientWidth - r.left - WIDTH - CELL, pointer.x - r.left - GRIP.x))
        const calm = !cat.current.puff
        cat.current = hold(cat.current, x, r.bottom - pointer.y - GRIP.y)
        if (calm && cat.current.puff) sayRef.current('Aaa, buluku ngembang!', 'teemo', 2200)
      }
      const near = draw(now) < NEAR && pointer.mouse
      const busy = near || talking.current || !!box.querySelector(':focus-visible') || !!document.querySelector('dialog[open]')
      const before = cat.current.act
      cat.current = advance(cat.current, dt, { min: -EDGE, max: max(), avoid: DUCK_X + DUCK_W / 2 - WIDTH / 2, busy })
      if (before !== cat.current.act) {
        if (cat.current.act === 'pulang') sayRef.current('Pulang ke pos dulu ah.', 'teemo', 2000)
        if (cat.current.act === 'mandi') sayRef.current('Mandi dulu…', 'teemo', 2000)
      }
    }

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.at = performance.now()
      pointer.mouse = e.pointerType === 'mouse'
    }
    /** Pulang dari kejutan: muncul di tepi kanan dan berlari ke tempatnya. */
    const onHome = () => {
      cat.current = still ? { ...START, x: -EDGE } : runTo({ ...START, x: max() }, Math.max(-EDGE, max() * 0.45))
    }
    window.addEventListener('teemo:pulang', onHome)
    if (still) return () => window.removeEventListener('teemo:pulang', onHome)

    const io = new IntersectionObserver(([en]) => {
      cancelAnimationFrame(raf)
      if (!en.isIntersecting) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    })
    io.observe(move)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('teemo:pulang', onHome)
    }
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function onGrab(e: React.PointerEvent) {
    dragged.current = false
    if (reduced.current || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    grip.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
  }

  function onRelease(e: React.PointerEvent) {
    if (grip.current?.id !== e.pointerId) return
    if (grip.current.moved) cat.current = drop(cat.current)
    grip.current = null
  }

  function onPoke() {
    // Klik yang menutup sebuah seretan bukan sapaan.
    if (dragged.current) {
      dragged.current = false
      return
    }
    const g = greet(greeted.current)
    greeted.current = g.count
    if (g.secret) {
      setLine(null)
      setSecret(true)
      return
    }
    cat.current = poke(cat.current)
    say(g.line ?? '', 'teemo', 1800)
  }

  function onStroke(e: React.PointerEvent) {
    const g = grip.current
    if (g) {
      if (g.id !== e.pointerId || g.moved || Math.hypot(e.clientX - g.x, e.clientY - g.y) < DRAG_DISTANCE) return
      g.moved = true
      dragged.current = true
      stroke.current = { dist: 0, x: 0, y: 0 }
      say('Eh, turunin!', 'teemo', 1600)
      return
    }
    if (e.pointerType !== 'mouse') return
    const s = stroke.current
    if (s.x || s.y) s.dist += Math.hypot(e.clientX - s.x, e.clientY - s.y)
    s.x = e.clientX
    s.y = e.clientY
    if (s.dist < PET_DISTANCE || cat.current.act === 'lompat') return
    s.dist = 0
    cat.current = pet(cat.current)
    say('Purrr…', 'teemo', 1600, true) // di samping, supaya hatinya terlihat
    const id = ++heartId.current
    setHearts((h) => [...h.slice(-5), { id, x: 30 + Math.round(Math.random() * 34) }])
  }

  function onQuack() {
    quacked.current += 1
    setSqueak(false)
    requestAnimationFrame(() => setSqueak(true))
    say(DUCK_LINES[quacked.current % DUCK_LINES.length], 'bebek', 2600)
    // Berhenti di sisi bebek yang paling dekat dengannya.
    const left = DUCK_X - WIDTH + EDGE
    const right = DUCK_X + DUCK_W - EDGE
    cat.current = runTo(cat.current, cat.current.x + WIDTH / 2 < DUCK_X + DUCK_W / 2 ? left : right)
  }

  const bubble = 'absolute z-10 w-max max-w-56 border border-line bg-surface-raised px-3 py-1.5 text-xs text-ink shadow-md'
  return (
    <div ref={root} className={`teemo ${className}`} data-pause-offscreen style={{ '--c': `${CELL}px` } as CSSProperties}>
      {secret && <SecretCredits onClose={() => setSecret(false)} />}
      <p role="status" className="sr-only">
        {line?.text}
      </p>
      <button
        type="button"
        onClick={onQuack}
        aria-label="Bebek karet, teman Teemo. Tekan untuk tips debugging"
        className="teemo-duck"
        style={{ left: DUCK_X }}
      >
        <span className={`teemo-duck-art ${squeak ? 'duck-squeak' : ''}`} onAnimationEnd={() => setSqueak(false)} />
      </button>
      {line?.from === 'bebek' && (
        <p aria-hidden="true" className={bubble} style={{ left: DUCK_X, bottom: 44 }}>
          {line.text}
        </p>
      )}
      <div ref={mover} className="teemo-mover" style={{ transform: `translateX(${-EDGE}px)` }}>
        {line?.from === 'teemo' && (
          <p aria-hidden="true" className={bubble} style={{ bottom: line.side ? 74 : 136, [line.right ? 'right' : 'left']: line.side ? 116 : 52 }}>
            {line.text}
          </p>
        )}
        {hearts.map((h) => (
          <span key={h.id} aria-hidden="true" className="teemo-heart" style={{ left: `${h.x}%` }} onAnimationEnd={() => setHearts((all) => all.filter((x) => x.id !== h.id))} />
        ))}
        <span ref={sprite} aria-hidden="true" className="teemo-sprite" />
        <button
          type="button"
          onClick={onPoke}
          onPointerDown={onGrab}
          onPointerMove={onStroke}
          onPointerUp={onRelease}
          onPointerCancel={onRelease}
          onLostPointerCapture={onRelease}
          onPointerLeave={() => (stroke.current = { dist: 0, x: 0, y: 0 })}
          aria-label="Teemo, maskot HMTI. Tekan untuk menyapa, elus dengan menggerakkan kursor di atasnya"
          className="teemo-hit"
        />
      </div>
    </div>
  )
}
