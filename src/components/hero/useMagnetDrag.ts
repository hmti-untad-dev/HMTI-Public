'use client'

import { useEffect } from 'react'

/**
 * Geser bermagnet untuk semua [data-drag] di dalam root (foto & stiker hero, ubin teknologi): bisa diseret
 * dengan tetikus atau pena; sentuhan hanya di dalam `touchWithin` (mis. rel layar lebar) supaya deretan yang
 * bisa di-scroll di ponsel tetap bisa di-scroll. Saat dilepas, elemen melenting kembali ke posisi semula.
 * Bila elemennya tautan, klik yang menyusul akhir geseran diredam. Klik tanpa geser tetap membuka tautannya; setelah digeser, klik berikutnya diredam.
 * Posisi geser disimpan di --dx/--dy (properti translate), jadi tidak bentrok dengan rotate/scale.
 */
export function useMagnetDrag(root: React.RefObject<HTMLElement | null>, key: unknown, touchWithin: string | null = null) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    let cur: { item: HTMLElement; id: number; x: number; y: number; dx: number; dy: number; moved: boolean } | null = null
    const settle = (item: HTMLElement) => {
      delete item.dataset.returning
    }
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      const item = (e.target as HTMLElement).closest<HTMLElement>('[data-drag]')
      if (!item || !el.contains(item)) return
      if (e.pointerType === 'touch' && !(touchWithin && item.closest(touchWithin))) return
      let dx = 0
      let dy = 0
      // Ditangkap lagi saat sedang melenting pulang: mulai dari posisi yang sedang tampil.
      if (item.dataset.returning) {
        const [tx = '0', ty = '0'] = getComputedStyle(item).translate.split(' ')
        dx = parseFloat(tx) || 0
        dy = parseFloat(ty) || 0
        item.style.setProperty('--dx', `${dx}px`)
        item.style.setProperty('--dy', `${dy}px`)
        settle(item)
      }
      cur = { item, id: e.pointerId, x: e.clientX, y: e.clientY, dx, dy, moved: false }
    }
    const move = (e: PointerEvent) => {
      if (!cur || e.pointerId !== cur.id) return
      const mx = e.clientX - cur.x
      const my = e.clientY - cur.y
      if (!cur.moved) {
        if (Math.hypot(mx, my) < 6) return
        cur.moved = true
        try {
          cur.item.setPointerCapture(e.pointerId)
        } catch {
          // Penunjuk sudah tidak aktif; geser tetap jalan lewat listener di window.
        }
        cur.item.dataset.dragging = 'true'
      }
      e.preventDefault()
      cur.item.style.setProperty('--dx', `${cur.dx + mx}px`)
      cur.item.style.setProperty('--dy', `${cur.dy + my}px`)
    }
    const up = (e: PointerEvent) => {
      if (!cur || e.pointerId !== cur.id) return
      const { item, moved } = cur
      cur = null
      if (!moved) return
      delete item.dataset.dragging
      // Magnet: lenting kembali ke posisi asal.
      item.dataset.returning = 'true'
      item.style.setProperty('--dx', '0px')
      item.style.setProperty('--dy', '0px')
      const done = (ev: TransitionEvent) => {
        if (ev.propertyName !== 'translate') return
        item.removeEventListener('transitionend', done)
        settle(item)
      }
      item.addEventListener('transitionend', done)
      setTimeout(() => settle(item), 900)
      // Redam klik yang menyusul akhir geseran.
      const stop = (ev: MouseEvent) => {
        ev.preventDefault()
        ev.stopPropagation()
      }
      item.addEventListener('click', stop, { capture: true, once: true })
      setTimeout(() => item.removeEventListener('click', stop, { capture: true }), 0)
    }
    const noNative = (e: DragEvent) => e.preventDefault()
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move, { passive: false })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    el.addEventListener('dragstart', noNative)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.removeEventListener('dragstart', noNative)
    }
  }, [root, key])
}
