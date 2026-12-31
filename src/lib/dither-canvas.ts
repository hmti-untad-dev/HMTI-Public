import { type Box, GLOW, TONES, glowMap } from './dither'

/** Sisi satu sel dither dalam px CSS. Kanvas digambar 1 sel = 1 piksel, lalu diperbesar CSS tanpa penghalusan. */
export const CELL = 3

/** Warna --dither-1..6 dari tema yang sedang aktif sebagai RGBA siap tulis; nada 0 transparan. `solid` = semuanya warna latar halaman. */
export function readPalette(solid = false): Uint32Array {
  const css = getComputedStyle(document.documentElement)
  const bytes = new Uint8ClampedArray(TONES * 4)
  for (let i = 1; i < TONES; i++) {
    const hex = css.getPropertyValue(solid ? '--bg' : `--dither-${i}`).trim()
    for (let c = 0; c < 3; c++) bytes[i * 4 + c] = parseInt(hex.slice(1 + c * 2, 3 + c * 2), 16)
    bytes[i * 4 + 3] = 255
  }
  return new Uint32Array(bytes.buffer)
}

/** Samakan ukuran kanvas dengan jumlah sel; true bila berubah. */
export function fitCanvas(canvas: HTMLCanvasElement, w: number, h: number): boolean {
  if (canvas.width === w && canvas.height === h) return false
  canvas.width = w
  canvas.height = h
  canvas.style.width = `${w * CELL}px`
  canvas.style.height = `${h * CELL}px`
  return true
}

/** Satu ImageData per kanvas dipakai ulang, supaya animasi tidak memesan memori tiap bingkai. */
const images = new WeakMap<HTMLCanvasElement, ImageData>()

export function paintTones(canvas: HTMLCanvasElement, tones: Uint8Array, palette: Uint32Array) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  let image = images.get(canvas)
  if (!image || image.width !== canvas.width || image.height !== canvas.height) {
    image = ctx.createImageData(canvas.width, canvas.height)
    images.set(canvas, image)
  }
  const px = new Uint32Array(image.data.buffer)
  for (let i = 0; i < px.length; i++) px[i] = palette[tones[i]]
  ctx.putImageData(image, 0, 0)
}

/** Pendar CRT di kanvas kecil (1 piksel = 1 blok) yang diperbesar halus oleh browser. Hanya di tema gelap. */
export function paintGlow(canvas: HTMLCanvasElement | null, tones: Uint8Array, w: number, palette: Uint32Array) {
  if (!canvas || !w || !isDark()) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const map = glowMap(tones, w)
  const gw = Math.ceil(w / GLOW)
  const gh = map.length / gw
  if (canvas.width !== gw || canvas.height !== gh) {
    canvas.width = gw
    canvas.height = gh
    canvas.style.width = `${gw * GLOW * CELL}px`
    canvas.style.height = `${gh * GLOW * CELL}px`
  }
  const image = ctx.createImageData(gw, gh)
  const px = new Uint32Array(image.data.buffer)
  const color = palette[TONES - 1] & 0xffffff
  for (let i = 0; i < px.length; i++) px[i] = color | (Math.round(map[i] * 255) << 24)
  ctx.putImageData(image, 0, 0)
}

export const isDark = () => document.documentElement.dataset.theme === 'dark'

export function onThemeChange(run: () => void): () => void {
  const watch = new MutationObserver(run)
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => watch.disconnect()
}

/** true bila teks duduk di atas kotak berlatar pekat (kartu, tombol) yang sudah menutup kanvas. */
function covered(node: Node, host: Element, seen: Map<Element, boolean>): boolean {
  const el = node.parentElement
  if (!el || el === host) return false
  const known = seen.get(el)
  if (known !== undefined) return known
  const color = getComputedStyle(el).backgroundColor
  const result = color.startsWith('rgb(') || covered(el, host, seen)
  seen.set(el, result)
  return result
}

/** Kotak tiap baris teks di dalam `host`, dalam sel relatif terhadap `frame`. Teks di atas kotak pekat dilewati. */
export function textBoxes(host: Element, frame: DOMRect): Box[] {
  const boxes: Box[] = []
  const seen = new Map<Element, boolean>()
  const walk = document.createTreeWalker(host, NodeFilter.SHOW_TEXT, (n) => (n.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP))
  const range = document.createRange()
  while (walk.nextNode()) {
    if (covered(walk.currentNode, host, seen)) continue
    range.selectNodeContents(walk.currentNode)
    for (const r of range.getClientRects()) {
      if (r.bottom < frame.top - 60 || r.top > frame.bottom + 60 || r.width < 2) continue
      boxes.push({ x: (r.left - frame.left) / CELL, y: (r.top - frame.top) / CELL, w: r.width / CELL, h: r.height / CELL })
    }
  }
  return boxes
}
