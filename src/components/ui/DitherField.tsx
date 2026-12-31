'use client'

import { useEffect, useRef } from 'react'

import { type FieldShape, clearAround, dimAround, fieldValues, quantize } from '@/lib/dither'
import { CELL, fitCanvas, onThemeChange, paintTones, readPalette, textBoxes } from '@/lib/dither-canvas'

/**
 * Latar gradasi dither (lib/dither.ts). Induknya harus `relative isolate`; kanvas duduk di belakang isi dan mengosongkan
 * diri di sekitar teks induknya, berapa pun panjang judulnya. Muncul bertahap sekali, lalu diam.
 * `solid` = semua titik memakai warna latar halaman (dipakai untuk melarutkan satu bagian ke bagian berikutnya).
 */
export function DitherField({ shape, className = 'inset-0', reveal = false, solid = false }: { shape: FieldShape; className?: string; reveal?: boolean; solid?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const frame = canvas?.parentElement
    const host = frame?.parentElement
    if (!canvas || !frame || !host) return
    let values: Float32Array = new Float32Array(0)
    let palette = readPalette(solid)
    let raf = 0
    let progress = reveal && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1

    const draw = () => paintTones(canvas, quantize(values, canvas.width, progress), palette)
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

    if (progress < 1) {
      const start = performance.now()
      let step = 0
      const grow = (now: number) => {
        // 14 langkah selama 0,9 detik: terasa seperti cetakan yang muncul, bukan pudar biasa.
        const next = Math.min(14, Math.floor(((now - start) / 900) * 14))
        if (next !== step) {
          step = next
          progress = 1 - (1 - step / 14) ** 3
          draw()
        }
        if (step < 14) raf = requestAnimationFrame(grow)
      }
      raf = requestAnimationFrame(grow)
    }

    const resize = new ResizeObserver(build)
    resize.observe(host)
    // Posisi teks berubah setelah animasi masuk dan huruf selesai dimuat.
    const settle = window.setTimeout(build, 1400)
    document.fonts.ready.then(() => canvas.isConnected && build())
    const stopTheme = onThemeChange(() => {
      palette = readPalette(solid)
      draw()
    })
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(settle)
      resize.disconnect()
      stopTheme()
    }
  }, [shape, reveal, solid])

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute -z-10 overflow-hidden ${className}`}>
      <canvas ref={ref} width={1} height={1} className="absolute left-0 top-0 max-w-none [image-rendering:pixelated]" />
    </div>
  )
}
