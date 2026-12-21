/** Penanda di setiap halaman admin salinan latihan (HMTI_LATIHAN=1), supaya tidak tertukar dengan situs asli. */
export function TrainingBanner() {
  if (process.env.HMTI_LATIHAN !== '1') return null
  return <p className="hm-latihan">Salinan latihan. Isinya data contoh, tidak memengaruhi situs asli.</p>
}
