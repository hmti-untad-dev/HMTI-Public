import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

export function RichText({ data, className = '' }: { data?: SerializedEditorState | null; className?: string }) {
  if (!data) return null
  return <LexicalRichText data={data} className={`space-y-4 text-ink-muted [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink [&_h2:not(:first-child)]:pt-4 [&_h3]:font-display [&_h3]:font-semibold [&_h3]:text-ink [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:space-y-2 [&_ol]:space-y-2 [&_ul]:pl-6 [&_ol]:pl-6 [&_a]:break-words [&_a]:font-medium [&_a]:text-link [&_a:hover]:underline ${className}`} />
}
