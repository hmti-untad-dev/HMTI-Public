'use client'

import Link from '@/components/ui/AppLink'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { NAV_GROUPS, isNavActive } from '@/lib/nav'

const HINT_KEY = 'hmti-tabs-hint'

/**
 * Tab halaman utama di bawah navbar untuk HP dan tablet (menu lengkap tetap di hamburger).
 * Bisa digeser ke samping; sisi yang masih punya lanjutan memudar. Garis penanda meluncur ke tab yang diketuk.
 * Menyembunyi saat menggulir ke bawah dan muncul lagi saat menggulir ke atas. Gayanya ada di globals.css (.mobile-tabs).
 */
export function MobileTabs() {
  const pathname = usePathname()
  const root = useRef<HTMLElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const bar = useRef<HTMLLIElement>(null)

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /** Letakkan garis di bawah sebuah tab dan geser tab itu ke tengah; tanpa tab (mis. beranda) garis hilang. */
  const mark = (a: HTMLElement | null, smooth = true) => {
    const ul = list.current
    const b = bar.current
    if (!ul || !b) return
    // Garis hanya meluncur bila sebelumnya sudah terlihat; saat halaman dimuat ia langsung di tempatnya.
    b.style.transition = smooth && b.style.opacity === '1' ? '' : 'none'
    b.style.opacity = a ? '1' : '0'
    if (!a) return ul.scrollTo({ left: 0 })
    b.style.width = `${a.offsetWidth - 24}px`
    b.style.transform = `translateX(${a.offsetLeft + 12}px)`
    ul.scrollTo({ left: a.offsetLeft - (ul.clientWidth - a.offsetWidth) / 2, behavior: smooth && !reduced() ? 'smooth' : 'auto' })
  }

  useEffect(() => {
    const place = (smooth: boolean) => mark(list.current?.querySelector<HTMLElement>('[aria-current="page"]') ?? null, smooth)
    place(true)
    // Lebar tab berubah setelah huruf web termuat atau layar diputar.
    const onResize = () => place(false)
    window.addEventListener('resize', onResize)
    let alive = true
    void document.fonts?.ready.then(() => alive && place(false))
    return () => {
      alive = false
      window.removeEventListener('resize', onResize)
    }
  }, [pathname])

  // Sembunyi saat turun, muncul saat naik. Pantulan gulir iOS di ujung halaman diabaikan.
  useEffect(() => {
    let last = window.scrollY
    let frame = 0
    const update = () => {
      frame = 0
      const el = root.current
      if (!el) return
      const max = document.documentElement.scrollHeight - window.innerHeight
      const y = Math.min(Math.max(window.scrollY, 0), Math.max(max, 0))
      if (y < 64) el.dataset.hidden = 'false'
      else if (Math.abs(y - last) < 8) return
      else el.dataset.hidden = String(y > last)
      last = y
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  // Pudar di sisi yang masih bisa digeser, dan satu isyarat geser kecil per sesi.
  useEffect(() => {
    const ul = list.current
    if (!ul) return
    const edges = () => {
      ul.dataset.more = [ul.scrollLeft > 4 && 'kiri', ul.scrollLeft < ul.scrollWidth - ul.clientWidth - 4 && 'kanan'].filter(Boolean).join(' ')
    }
    edges()
    ul.addEventListener('scroll', edges, { passive: true })
    const ro = new ResizeObserver(edges)
    ro.observe(ul)

    let timer: number | undefined
    try {
      if (ul.scrollWidth > ul.clientWidth && !reduced() && !sessionStorage.getItem(HINT_KEY)) {
        timer = window.setTimeout(() => {
          sessionStorage.setItem(HINT_KEY, '1')
          if (ul.scrollLeft < 4) {
            ul.querySelectorAll('li:not(.mobile-tabs-bar)').forEach((li) =>
              li.animate([{ transform: 'none' }, { transform: 'translateX(-28px)', offset: 0.4 }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }),
            )
          }
        }, 1800)
      }
    } catch {
      /* penyimpanan diblokir: isyarat dilewati */
    }
    return () => {
      ul.removeEventListener('scroll', edges)
      ro.disconnect()
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <nav ref={root} aria-label="Halaman utama" className="mobile-tabs lg:hidden">
      <ul ref={list} data-more="kanan">
        {NAV_GROUPS.map((g) => (
          <li key={g.href}>
            <Link
              href={g.href}
              aria-current={isNavActive(g, pathname) ? 'page' : undefined}
              onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey) mark(e.currentTarget)
              }}
            >
              {g.label}
            </Link>
          </li>
        ))}
        <li ref={bar} role="presentation" aria-hidden="true" className="mobile-tabs-bar" />
      </ul>
    </nav>
  )
}
