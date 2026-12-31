'use client'

import { useEffect, useRef } from 'react'

import { afterBoot } from '@/lib/boot'
import { type FieldShape, clearAround, dimAround, fieldValues, quantize } from '@/lib/dither'
import { CELL, fitCanvas, onThemeChange, paintGlow, paintTones, readPalette, textBoxes } from '@/lib/dither-canvas'

/**
 * Latar gradasi dither (lib/dither.ts). Induknya harus `relative isolate`; kanvas duduk di belakang isi dan mengosongkan
 * diri di sekitar teks induknya, berapa pun panjang judulnya. Menyala dan muncul bertahap sekali, lalu diam.
 * Titiknya bertekstur CRT (.crt di globals.css). Beberapa DitherField boleh dibungkus satu `data-dither-group` ber-.crt
 * supaya garisnya diam bersama; teks yang dihindari tetap milik induk pembungkus itu.
 * `solid` = semua titik memakai warna latar halaman (dipakai untuk melarutkan satu bagian ke bagian berikutnya).
 */
export function DitherField({ shape, className = 'inset-0', reveal = false, solid = false }: { shape: FieldShape; className?: string; reveal?: boolean; solid?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const frame = frameRef.current
    const host = (frame?.closest('[data-dither-group]') ?? frame)?.parentElement
    if (!canvas || !frame || !host) return
    let values: Float32Array = new Float32Array(0)
    let palette = readPalette(solid)
    let raf = 0
    let settle = 0
    let progress = reveal && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1

    const draw = () => {
      // Lapisan yang tersembunyi di lebar layar ini belum punya ukuran.
      if (!values.length) return
      const tones = quantize(values, canvas.width, progress)
      paintTones(canvas, tones, palette)
      if (!solid) paintGlow(glowRef.current, tones, canvas.width, palette)
    }
    const build = () => {
      const box = frame.getBoundingClientRect()
      const w = Math.ceil(box.width / CELL)
      const h = Math.ceil(box.height / CELL)
      if (!w || !h) return
      fitCanvas(canvas, w, h)
      values = (shape === 'terbit' ? dimAround : clearAround)(fieldValues(shape, w, h), w, textBoxes(host, box))
      draw()
    }
    build()

    // Menunggu layar boot, supaya tidak habis di balik tirai.
    const cancelBoot = afterBoot(() => {
      // Posisi teks berubah setelah animasi masuk selesai.
      settle = window.setTimeout(build, 1400)
      if (progress === 1) return
      // Seluruh kelompok terbuka dari satu garis tengah, bukan tiap lapisan sendiri-sendiri.
      ;(frame.closest<HTMLElement>('[data-dither-group]') ?? frame).dataset.crtOn = ''
      let last = 0
      let step = 0
      const grow = (now: number) => {
        // 18 langkah selama sekitar 1 detik, mulai dari sepertiga supaya garis yang membuka sudah terlihat, seperti cetakan yang muncul. Selalu satu langkah per kali, jadi tidak
        // melompat ke hampir penuh saat halaman masih sibuk memuat.
        if (now - last >= 55) {
          last = now
          step++
          const t = step / 18
          progress = 0.35 + 0.65 * t * t * (3 - 2 * t)
          draw()
        }
        if (step < 18) raf = requestAnimationFrame(grow)
      }
      raf = requestAnimationFrame(grow)
    })

    const resize = new ResizeObserver(build)
    resize.observe(host)
    document.fonts.ready.then(() => canvas.isConnected && build())
    const stopTheme = onThemeChange(() => {
      palette = readPalette(solid)
      draw()
    })
    return () => {
      cancelBoot()
      cancelAnimationFrame(raf)
      clearTimeout(settle)
      resize.disconnect()
      stopTheme()
    }
  }, [shape, reveal, solid])

  return (
    <div ref={frameRef} aria-hidden="true" className={`pointer-events-none absolute -z-10 overflow-hidden ${className}`}>
      <div className={solid ? undefined : 'crt absolute inset-0'}>
        <canvas ref={ref} width={1} height={1} className="absolute left-0 top-0 max-w-none [image-rendering:pixelated]" />
      </div>
      {!solid && <canvas ref={glowRef} width={1} height={1} className="crt-glow" />}
    </div>
  )
}
