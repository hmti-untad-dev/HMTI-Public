'use client'

import { useEffect, useRef } from 'react'

import { type Cursor, type PaluScene, createPalu } from '@/lib/dither'
import { CELL, fitCanvas, isDark, onThemeChange, paintGlow, paintTones, readPalette, textBoxes } from '@/lib/dither-canvas'

/** Jeda antarbingkai saat kursor tidak ada: air dan kabut pelan, jadi 15 bingkai per detik sudah cukup. */
const IDLE_MS = 1000 / 15
const PLACE = 'Kampung-Nelayan-Plw'

/**
 * Teluk Palu ber-dither dari Batu Gajah, Kampung Nelayan, sebagai latar footer: sore di tema terang, malam berbulan di
 * tema gelap. Duduk di belakang isi induknya (harus `relative isolate`) dan meredup di sekitar teks. Selama ada kursor,
 * gambarnya mengikuti laju layar supaya terasa langsung; tanpa kursor cukup pelan, dan berhenti saat tidak terlihat.
 * Satu pita cahaya samar turun pelan (bandAt).
 * Label nama tempat mengikuti kursor (di layar sentuh muncul sebentar saat pemandangan diketuk).
 * `moon` menggeser bulan/matahari (pecahan lebar).
 * Pengguna "gerak dikurangi" melihat satu bingkai diam, labelnya tetap ada.
 */
export function PaluFooter({ className = '', moon }: { className?: string; moon?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLCanvasElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const label = labelRef.current
    const frame = frameRef.current
    const host = frame?.parentElement
    if (!canvas || !label || !frame || !host) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const cursor: Cursor = { x: 0, y: 0, strength: 0 }
    const target = { x: 0, y: 0, strength: 0 }
    let scene: PaluScene | null = null
    let palette = readPalette()
    let visible = false
    let raf = 0
    let last = 0
    let t = 0
    let hide = 0

    const draw = () => {
      if (!scene) return
      const tones = scene.frame(t, cursor)
      paintTones(canvas, tones, palette)
      paintGlow(glowRef.current, tones, canvas.width, palette)
    }
    // Pemandangan baru disusun saat footer mendekati layar, jadi halaman yang tidak digulir tidak menanggungnya.
    const build = () => {
      const box = frame.getBoundingClientRect()
      const w = Math.ceil(box.width / CELL)
      const h = Math.ceil(box.height / CELL)
      if (!w || !h) return
      fitCanvas(canvas, w, h)
      palette = readPalette()
      scene = createPalu(w, h, isDark(), textBoxes(host, box), moon && moon * w)
      draw()
    }
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const active = target.strength > 0 || cursor.strength > 0.01
      const dt = now - last
      if (!active && dt < IDLE_MS) return
      last = now
      t += Math.min(dt, 200) / 1000
      // Berbasis waktu, jadi sama cepatnya di layar 60 maupun 120 Hz.
      const follow = 1 - Math.exp(-dt / 45)
      cursor.x += (target.x - cursor.x) * follow
      cursor.y += (target.y - cursor.y) * follow
      cursor.strength += (target.strength - cursor.strength) * (1 - Math.exp(-dt / 110))
      if (!target.strength && cursor.strength < 0.01) cursor.strength = 0
      draw()
    }
    const sync = () => {
      const run = visible && !document.hidden && !reduced.matches
      if (run && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      } else if (!run && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }
    /** Label di dekat titik ini; disembunyikan di atas tautan dan tombol supaya tidak menghalangi. */
    const point = (e: PointerEvent) => {
      const box = frame.getBoundingClientRect()
      const x = e.clientX - box.left
      const y = e.clientY - box.top
      const free = y > 0 && !(e.target as Element).closest('a, button, label, input')
      const flip = x > box.width - label.offsetWidth - 32
      label.style.transform = `translate(${Math.round(flip ? x - label.offsetWidth - 14 : x + 16)}px, ${Math.round(Math.min(y + 18, box.height - label.offsetHeight - 8))}px)`
      label.style.opacity = free ? '1' : '0'
      return { x: x / CELL, y: y / CELL }
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const p = point(e)
      if (cursor.strength < 0.05) Object.assign(cursor, p)
      Object.assign(target, p, { strength: 1 })
    }
    const leave = () => {
      target.strength = 0
      label.style.opacity = '0'
    }
    const tap = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return
      point(e)
      clearTimeout(hide)
      hide = window.setTimeout(() => (label.style.opacity = '0'), 1800)
    }

    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible && !scene) build()
        sync()
      },
      { rootMargin: '200px' },
    )
    seen.observe(frame)
    const resize = new ResizeObserver(() => scene && build())
    resize.observe(frame)
    document.fonts.ready.then(() => canvas.isConnected && scene && build())
    const stopTheme = onThemeChange(() => scene && build())
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    host.addEventListener('pointerup', tap)
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(hide)
      seen.disconnect()
      resize.disconnect()
      stopTheme()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
      host.removeEventListener('pointerup', tap)
      document.removeEventListener('visibilitychange', sync)
      reduced.removeEventListener('change', sync)
    }
  }, [moon])

  return (
    <div ref={frameRef} aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-hidden ${className}`}>
      <div className="crt absolute inset-0">
        <canvas ref={ref} width={1} height={1} className="absolute left-0 top-0 max-w-none [image-rendering:pixelated]" />
      </div>
      <canvas ref={glowRef} width={1} height={1} className="crt-glow" />
      <span
        ref={labelRef}
        data-place
        className="absolute left-0 top-0 whitespace-nowrap bg-brand px-2 py-1 font-mono text-xs text-on-brand opacity-0 transition-opacity duration-150"
      >
        {PLACE}
      </span>
    </div>
  )
}
