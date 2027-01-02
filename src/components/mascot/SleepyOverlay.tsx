'use client'

import { useEffect, useRef, useState } from 'react'

import type { Anim } from '@/lib/teemo'
import { TeemoSprite } from './TeemoSprite'

type Phase = 'off' | 'arrive' | 'sniff' | 'roam' | 'look' | 'back' | 'drowsy' | 'sleepy' | 'asleep' | 'wake' | 'greet' | 'leaving'

const IDLE_MS = 45_000
const EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'wheel', 'pointerdown'] as const

/** Linimasa jalan-jalan (ms sejak muncul). Harus sama dengan keyframe cat-wander (8 detik) di globals.css. */
const WANDER: [number, Phase][] = [
  [3000, 'sniff'],
  [4200, 'roam'],
  [6200, 'look'],
  [6800, 'back'],
  [8000, 'drowsy'],
  [9600, 'sleepy'],
  [10700, 'asleep'],
]
/** Linimasa bangun: kaget dan melompat, menyapa senang, lalu pergi. */
const WAKE: [number, Phase | 'off'][] = [
  [700, 'greet'],
  [1500, 'leaving'],
  [2000, 'off'],
]

/** Gerakan sprite di tiap babak; `once` diputar sekali lalu diam di frame akhir. */
const POSE: Record<Exclude<Phase, 'off'>, { anim: Anim; once?: boolean }> = {
  arrive: { anim: 'jalan' },
  sniff: { anim: 'menoleh' },
  roam: { anim: 'jalan' },
  look: { anim: 'menoleh' },
  back: { anim: 'jalan' },
  drowsy: { anim: 'menguap', once: true },
  sleepy: { anim: 'dielus' },
  asleep: { anim: 'tidur' },
  wake: { anim: 'lompat', once: true },
  greet: { anim: 'dielus' },
  leaving: { anim: 'lari' },
}

const MESSAGE: Partial<Record<Phase, string>> = {
  arrive: 'Hm? Sepi sekali… jalan-jalan dulu ah',
  sniff: 'Ada orang?',
  roam: 'Cari tempat empuk…',
  look: 'Nah, itu dia!',
  back: 'Nah, itu dia!',
  drowsy: 'Hoaaam… Teemo ngantuk',
  sleepy: 'Hoaaam… Teemo ngantuk',
  greet: 'Eh! Kamu balik!',
}

/**
 * Easter egg: diam 45 detik, Teemo muncul di tepi bawah layar (halaman tidak diredupkan) dan berjalan-jalan sekitar 8 detik (masuk, menoleh, berbalik
 * mencari tempat, melihat bantal, kembali), lalu naik ke bantal, menguap, dan tidur (zZz).
 * Aktivitas apa pun membangunkannya: kaget melompat (!), menyapa dengan mata senang, lalu pergi.
 * Tidak muncul saat tab tersembunyi atau ada audio (mis. Mars) yang diputar.
 * Dengan gerak dikurangi, ia langsung muncul dalam keadaan tidur tanpa animasi dan hilang seketika saat bangun.
 */
export function SleepyOverlay() {
  const [phase, setPhase] = useState<Phase>('off')
  const phaseRef = useRef<Phase>('off')
  const shownAt = useRef(0)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let idle: number | undefined

    const go = (p: Phase) => {
      phaseRef.current = p
      // Selama ia di sini, Teemo di footer disembunyikan.
      if (p === 'off') delete document.documentElement.dataset.teemo
      else document.documentElement.dataset.teemo = 'jalan'
      setPhase(p)
    }
    const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
    const clearAll = () => {
      timers.current.forEach(window.clearTimeout)
      timers.current = []
    }
    const audioPlaying = () => [...document.querySelectorAll('audio')].some((a) => !a.paused)

    const arm = () => {
      window.clearTimeout(idle)
      idle = window.setTimeout(show, IDLE_MS)
    }

    function show() {
      if (document.hidden || audioPlaying()) return arm()
      shownAt.current = Date.now()
      if (reduced) return go('asleep')
      go('arrive')
      WANDER.forEach(([ms, p]) => later(ms, () => go(p)))
    }

    function wake() {
      if (Date.now() - shownAt.current < 500) return // abaikan gerakan sisa saat baru muncul
      clearAll()
      if (reduced) {
        go('off')
      } else {
        go('wake')
        WAKE.forEach(([ms, p]) => later(ms, () => go(p)))
      }
      arm()
    }

    const onActivity = () => {
      const p = phaseRef.current
      if (p === 'off') arm()
      else if (p !== 'wake' && p !== 'greet' && p !== 'leaving') wake()
    }

    EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))
    // Lagu mulai diputar (mis. Mars) juga membangunkan Teemo; event play tidak menggelembung, jadi pakai capture.
    document.addEventListener('play', onActivity, true)
    arm()
    return () => {
      EVENTS.forEach((e) => window.removeEventListener(e, onActivity))
      document.removeEventListener('play', onActivity, true)
      window.clearTimeout(idle)
      clearAll()
      if (phaseRef.current !== 'off') delete document.documentElement.dataset.teemo
    }
  }, [])

  if (phase === 'off') return null

  const walking = ['arrive', 'sniff', 'roam', 'look', 'back'].includes(phase)
  const waking = phase === 'wake' || phase === 'greet' || phase === 'leaving'
  const cushion = !(phase === 'arrive' || phase === 'sniff' || phase === 'roam')
  const message = MESSAGE[phase]
  const { anim, once } = POSE[phase]

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-[90] flex items-end justify-center transition-opacity duration-500 ${
        phase === 'leaving' ? 'opacity-0' : 'cat-overlay-in opacity-100'
      }`}
    >
      <div className="relative h-64 w-[min(30rem,92vw)]">
        {message && (
          <p
            key={message}
            className="cat-say absolute left-1/2 top-0 z-10 -translate-x-1/2 whitespace-nowrap border border-line bg-surface-raised px-4 py-2 font-mono text-xs text-ink shadow-md"
          >
            {message}
          </p>
        )}

        {/* Bantal: muncul saat Teemo melihatnya, tetap ada sampai ia pergi. */}
        <div className="absolute inset-x-0 bottom-0 flex justify-center">
          <div className={`teemo-cushion shrink-0 transition-opacity duration-500 ${cushion && phase !== 'leaving' ? 'opacity-100' : 'opacity-0'}`} />
        </div>

        {/* Satu sprite untuk semua babak: pembungkusnya berjalan (cat-wander), lalu melompat naik ke bantal. */}
        <div className={`absolute inset-x-0 flex justify-center ${walking ? 'bottom-0' : 'bottom-5'}`}>
          <div key={walking ? 'walk' : waking ? (phase === 'leaving' ? 'leave' : 'wake') : 'bed'} className={walking ? 'cat-wander' : phase === 'leaving' ? 'cat-leave' : 'cat-hop'}>
            <TeemoSprite anim={anim} once={once} cell={3} />
          </div>
          {phase === 'wake' && <span className="cat-alert absolute left-[72%] top-0 font-display text-4xl font-bold text-landmark">!</span>}
        </div>

        {phase === 'asleep' && (
          <div className="absolute left-[64%] top-[38%] font-display font-bold text-ink-muted">
            <span className="cat-z absolute left-0 top-0 text-2xl">z</span>
            <span className="cat-z absolute left-5 top-0 text-3xl" style={{ animationDelay: '0.9s' }}>Z</span>
            <span className="cat-z absolute left-11 top-0 text-4xl" style={{ animationDelay: '1.8s' }}>Z</span>
          </div>
        )}
      </div>
    </div>
  )
}
