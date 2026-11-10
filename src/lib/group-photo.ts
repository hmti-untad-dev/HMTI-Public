import { type Focus, focusCrop, hasFocus } from './focus'

/**
 * Foto bersama: beberapa pengurus memakai foto yang sama (diunggah sekali dan dipilih ulang, atau diunggah
 * berkali-kali). Bila tiap orang sudah menandai wajahnya lewat "Fokus foto" di admin, situs menampilkan foto utuh
 * dengan label nama di samping tiap orang dan menyorot orang yang dipilih (bagian lain diredupkan).
 */

type MediaLike = { id?: number | string | null; filesize?: number | null; width?: number | null; height?: number | null } | null | undefined

/** Sidik foto: berkas yang sama yang diunggah dua kali punya ukuran berkas dan dimensi yang sama persis. */
export function photoKey(m: MediaLike) {
  if (!m) return null
  if (m.filesize && m.width && m.height) return `${m.filesize}:${m.width}x${m.height}`
  return m.id != null ? `id:${m.id}` : null
}

type Pt = { x: number; y: number }

/** Bingkai poster di situs (4:5). Semua hitungan memakai satuan bingkai ini lalu diubah ke persen. */
const FW = 4
const FH = 5

/**
 * Wilayah milik satu orang: bagian bingkai yang lebih dekat ke orang itu daripada ke orang lain (sel Voronoi),
 * dipotong dari persegi bingkai dengan setengah-bidang per orang lain. Hasilnya poligon dalam persen bingkai.
 */
function cellOf(points: Pt[], i: number): Pt[] {
  let poly: Pt[] = [
    { x: 0, y: 0 },
    { x: FW, y: 0 },
    { x: FW, y: FH },
    { x: 0, y: FH },
  ]
  const me = points[i]
  points.forEach((o, j) => {
    if (j === i || poly.length === 0) return
    const nx = o.x - me.x
    const ny = o.y - me.y
    const mx = (o.x + me.x) / 2
    const my = (o.y + me.y) / 2
    const side = (p: Pt) => (p.x - mx) * nx + (p.y - my) * ny // <= 0: sisi milik "me"
    const out: Pt[] = []
    for (let k = 0; k < poly.length; k++) {
      const a = poly[k]
      const b = poly[(k + 1) % poly.length]
      const sa = side(a)
      const sb = side(b)
      if (sa <= 0) out.push(a)
      if ((sa <= 0) !== (sb <= 0)) {
        const t = sa / (sa - sb)
        out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
      }
    }
    poly = out
  })
  return poly.map((p) => ({ x: (p.x / FW) * 100, y: (p.y / FH) * 100 }))
}

export type GroupSpot<T> = {
  item: T
  /** Titik wajah dalam persen bingkai. */
  x: number
  y: number
  /** Perkiraan tinggi wajah dalam persen tinggi bingkai (dari perbesaran yang disimpan saat wajah diklik). */
  face: number
  /** Wilayah orang ini di bingkai, sebagai atribut points SVG (viewBox 0 0 100 100). */
  cell: string
}

/**
 * Tata letak foto bersama di bingkai 4:5: fokus gabungan (titik tengah semua wajah, tanpa perbesaran) dipakai
 * PixelPortrait untuk memotong foto, lalu posisi tiap wajah dan wilayahnya dihitung dengan potongan yang sama.
 */
export function groupLayout<T extends { focus: Focus | null }>(items: T[], nw: number, nh: number) {
  const marked = items.filter((m) => hasFocus(m.focus))
  const mean = (k: 'x' | 'y') => marked.reduce((s, m) => s + (m.focus![k] ?? 0), 0) / marked.length
  const focus: Focus = { x: mean('x'), y: mean('y'), zoom: 1 }
  const crop = focusCrop(nw, nh, FW, FH, focus)
  const r34 = Math.max(3 / nw, 4 / nh)
  const pts = marked.map((m) => ({ x: crop.dx + (m.focus!.x! / 100) * crop.dw, y: crop.dy + (m.focus!.y! / 100) * crop.dh }))
  const spots: GroupSpot<T>[] = marked.map((item, i) => {
    // Saat wajah diklik, perbesaran dibuat agar wajah = 20% tinggi bingkai 3:4; dibalik untuk menaksir tinggi wajah.
    const facePx = (0.8 / ((item.focus!.zoom ?? 1.8) * r34)) as number
    const face = Math.min(22, Math.max(5, ((facePx * (crop.dh / nh)) / FH) * 100))
    return {
      item,
      x: (pts[i].x / FW) * 100,
      y: (pts[i].y / FH) * 100,
      face,
      cell: cellOf(pts, i)
        .map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
        .join(' '),
    }
  })
  return { focus, spots }
}
