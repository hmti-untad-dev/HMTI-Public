import { getFounderMessages, mediaOf } from '@/lib/data'
import { pad } from '@/lib/format'
import { Reveal } from '../ui/Reveal'

const initialsOf = (name: string) =>
  name
    .replace(/^(Dr|Ir|Prof)\.\s*/gi, '')
    .replace(/^(Dr|Ir|Prof)\.\s*/gi, '')
    .split(',')[0]
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')

/**
 * Pesan perwakilan dosen pendiri, di bagian Sejarah halaman Tentang. Sengaja dibuat seperti lembar surat yang
 * tampil bersamaan (bukan slider), supaya berbeda dari kutipan tokoh yang bergantian di Jejak Kepemimpinan.
 * Isinya dari CMS: Testimoni berjenis "Pesan dosen pendiri". Pesan yang belum diisi ("(menyusul)") disaring di lib/data.ts.
 */
export async function FounderMessages({ className = '' }: { className?: string }) {
  const messages = await getFounderMessages()
  if (messages.length === 0) return null

  return (
    <div className={className}>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-sm font-semibold text-link">Dari para pendiri</p>
          <h3 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Pesan dosen pendiri</h3>
        </div>
        <p className="max-w-sm text-sm text-ink-muted">Perwakilan dosen yang mendampingi lahirnya HMTI UNTAD pada 2014.</p>
      </div>

      <Reveal as="ol" stagger className={`mt-6 grid gap-px border border-line bg-line ${messages.length > 1 ? 'md:grid-cols-2' : ''}`}>
        {messages.map((m, i) => {
          const pending = /^\((menyusul|contoh)\)/i.test(m.quote)
          const text = pending ? 'Pesan beliau untuk HMTI UNTAD sedang dikumpulkan.' : m.quote
          const photo = mediaOf(m.photo)
          return (
            <li key={m.id} className="flex flex-col bg-surface-raised p-6 sm:p-8">
              <p className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                <span>Pesan untuk HMTI</span>
                <span className="text-link">{pad(i + 1)}</span>
              </p>
              <blockquote className="mt-5 flex-1">
                <p className={pending ? 'text-ink-muted italic' : 'font-display text-xl font-medium leading-relaxed tracking-tight sm:text-2xl'}>{text}</p>
              </blockquote>
              <div className="mt-8 flex items-center gap-4 border-t border-dashed border-line pt-5">
                {photo?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo.url} alt="" width={56} height={56} loading="lazy" decoding="async" className="size-14 shrink-0 border border-line object-cover" />
                ) : (
                  <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center border border-line bg-surface-alt font-display text-lg font-bold text-ink-muted">
                    {initialsOf(m.authorName)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-display font-semibold leading-snug">{m.authorName}</p>
                  {m.authorRole && <p className="text-sm text-ink-muted">{m.authorRole}</p>}
                </div>
              </div>
            </li>
          )
        })}
      </Reveal>
    </div>
  )
}
