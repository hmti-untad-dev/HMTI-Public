'use client'

const CSS =
  ':root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;align-content:center;padding:2rem;box-sizing:border-box;font:1.0625rem/1.6 system-ui,sans-serif;background:light-dark(#f4f5fa,#121212);color:light-dark(#121212,#eceef7)}main{max-width:36rem;margin:0 auto;width:100%}h1{font-size:2rem;line-height:1.15;letter-spacing:-.02em;margin:0 0 .75rem}p{margin:0 0 1.5rem;color:light-dark(#565a6b,#b3b3b3)}button{font:inherit;font-weight:600;border:0;padding:.75rem 1.25rem;background:#3e4094;color:#f7f8fc;cursor:pointer}a{color:light-dark(#3e4094,#b4d6fe);margin-left:1.25rem}'

/** Jalan terakhir bila layout ikut gagal: berdiri sendiri, tanpa CSS atau komponen situs. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="id">
      <head>
        <title>Situs sedang bermasalah | HMTI UNTAD</title>
        <style>{CSS}</style>
      </head>
      <body>
        <main>
          <h1>Situs sedang bermasalah</h1>
          <p>HMTI UNTAD belum bisa ditampilkan. Coba muat ulang sebentar lagi.</p>
          <button type="button" onClick={reset}>
            Coba lagi
          </button>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/">Ke beranda</a>
        </main>
      </body>
    </html>
  )
}
