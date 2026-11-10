/**
 * Fokus foto: titik (x, y dalam persen dari lebar/tinggi foto) yang harus berada di tengah bingkai, ditambah
 * perbesaran. Dipakai saat satu foto berisi beberapa orang (mis. poster berdua): tiap orang menyimpan fokusnya
 * sendiri sehingga bingkai potretnya hanya menampilkan dirinya. Diatur di admin (Anggota / Keanggotaan) lewat
 * components/admin/FocusPicker.tsx, termasuk deteksi wajah otomatis.
 */
export type Focus = { x?: number | null; y?: number | null; zoom?: number | null }

/** Posisi vertikal titik fokus di bingkai: sedikit di atas tengah, karena wajah ada di sepertiga atas potret. */
const ANCHOR_Y = 0.38

export const hasFocus = (f?: Focus | null): f is Focus => f != null && typeof f.x === 'number' && typeof f.y === 'number'

/**
 * Hitung ukuran dan posisi gambar (nw x nh) agar menutupi bingkai (w x h). Tanpa fokus: crop "cover" sedikit
 * ke atas seperti sebelumnya. Dengan fokus: titik fokus diletakkan di tengah bingkai lalu digeser seperlunya
 * agar tidak ada sisi kosong.
 */
export function focusCrop(nw: number, nh: number, w: number, h: number, focus?: Focus | null) {
  const zoom = hasFocus(focus) ? Math.min(6, Math.max(1, focus.zoom ?? 1)) : 1
  const r = Math.max(w / nw, h / nh) * zoom
  const dw = nw * r
  const dh = nh * r
  if (!hasFocus(focus)) return { dw, dh, dx: (w - dw) / 2, dy: (h - dh) * 0.3 }
  const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v))
  return {
    dw,
    dh,
    dx: clamp(w / 2 - (focus.x! / 100) * dw, w - dw),
    dy: clamp(h * ANCHOR_Y - (focus.y! / 100) * dh, h - dh),
  }
}

/**
 * Perbesaran agar wajah setinggi `faceH` (persen tinggi foto) mengisi sekitar seperlima tinggi bingkai potret 3:4.
 */
export function zoomForFace(nw: number, nh: number, faceH: number) {
  const r = Math.max(3 / nw, 4 / nh)
  const faceOnFrame = (faceH / 100) * nh * r
  return Math.round(Math.min(6, Math.max(1, (0.2 * 4) / faceOnFrame)) * 100) / 100
}
