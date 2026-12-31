import type { ReactNode } from 'react'

import { Button } from './Button'
import { Container } from './Container'
import { Reveal } from './Reveal'

type Props = {
  id?: string
  eyebrow?: string
  title?: string
  action?: { href: string; label: string }
  tone?: 'default' | 'alt'
  /** Latar hias di belakang isi, mis. DitherField. */
  backdrop?: ReactNode
  children: ReactNode
}

/** Pembungkus section standar: judul, tombol "See more", dan latar selang-seling. */
export function Section({ id, eyebrow, title, action, tone = 'default', backdrop, children }: Props) {
  return (
    <section id={id} className={`scroll-mt-28 ${tone === 'alt' ? 'bg-surface-alt' : ''} ${backdrop ? 'relative isolate' : ''}`} style={{ paddingBlock: 'var(--spacing-section)' }}>
      {backdrop}
      <Container>
        <Reveal>
        {(title || action) && (
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              {eyebrow && (
                <p className="mb-1 text-sm font-semibold text-link">{eyebrow}</p>
              )}
              {title && (
                <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  <span className="mask-line">
                    <span>{title}</span>
                  </span>
                  <span className="sec-rule" aria-hidden="true" />
                </h2>
              )}
            </div>
            {action && (
              <Button href={action.href} variant="outline">
                {action.label}
              </Button>
            )}
          </header>
        )}
        {children}
        </Reveal>
      </Container>
    </section>
  )
}
