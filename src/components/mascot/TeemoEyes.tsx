'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'

import { SPRITE } from '@/lib/teemo'

const KEY = 'teemo-intip'
const WAIT = 2500 // ms tempatnya terlihat sebelum mata terbuka
/** Kolom gambar di intip.png: 0 setengah terbuka, 1 tengah, 2 kiri, 3 kanan, 4 wajah utuh; -1 = terpejam (kosong). */
const SCENE: [number, number][] = [
  [0, 120],
  [1, 1100],
  [2, 900],
  [3, 1000],
  [1, 500],
  [0, 90],
  [-1, 110],
  [0, 90],
  [1, 1600],
  [0, 120],
]
const CAUGHT: [number, number][] = [
  [4, 700],
  [-1, 250],
]

/**
 * Kejutan di mode gelap: sepasang mata Teemo terbuka di pojok yang gelap, melirik, berkedip, lalu hilang. Diklik: wajahnya
 * terlihat sekejap lalu ia kabur ke footer. Sekali per kunjungan, tanpa petunjuk, dan tidak ada saat gerak dikurangi.
 * Hiasan saja: dilewati pembaca layar dan urutan Tab. Induknya harus `relative`.
 */
export function TeemoEyes() {
  const ref = useRef<HTMLDivElement>(null)
  const play = useRef<(scene: [number, number][], caught?: boolean) => void>(undefined)
  const [cell, setCell] = useState(-1)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const html = document.documentElement
    let timer = 0

    const end = (caught: boolean) => {
      setCell(-1)
      if (html.dataset.teemo !== 'intip') return
      delete html.dataset.teemo
      if (caught) window.dispatchEvent(new Event('teemo:pulang'))
    }
    play.current = (scene, caught = false) => {
      window.clearTimeout(timer)
      const step = (i: number) => {
        // Tema diganti di tengah jalan: kejutannya selesai, karena di latar terang matanya tampak aneh.
        if (i >= scene.length || html.dataset.theme !== 'dark') return end(caught)
        setCell(scene[i][0])
        timer = window.setTimeout(() => step(i + 1), scene[i][1])
      }
      step(0)
    }

    const seen = () => {
      try {
        return sessionStorage.getItem(KEY) !== null
      } catch {
        return false
      }
    }
    const io = new IntersectionObserver(
      ([en]) => {
        window.clearTimeout(timer)
        if (!en.isIntersecting) return end(false)
        timer = window.setTimeout(() => {
          if (html.dataset.theme !== 'dark' || html.dataset.teemo || seen()) return
          try {
            sessionStorage.setItem(KEY, '1')
          } catch {
            /* penyimpanan diblokir: kejutannya boleh terulang */
          }
          html.dataset.teemo = 'intip'
          play.current?.(SCENE)
        }, WAIT)
      },
      { threshold: 0.9 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
      end(false)
    }
  }, [])

  const style = { '--w': SPRITE.intip.lebar, '--h': SPRITE.intip.tinggi, '--n': SPRITE.intip.frame, '--i': cell } as CSSProperties
  return (
    <div ref={ref} aria-hidden="true" className="teemo-eyes" style={style}>
      {cell >= 0 && <button type="button" tabIndex={-1} className="teemo-eyes-art" onClick={() => cell !== 4 && play.current?.(CAUGHT, true)} />}
    </div>
  )
}
