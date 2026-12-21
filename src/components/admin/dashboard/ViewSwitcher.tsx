'use client'

import { usePreferences } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { Clipboard } from 'pixelarticons/react/Clipboard.js'
import { Layout } from 'pixelarticons/react/Layout.js'
import { ListBox } from 'pixelarticons/react/ListBox.js'
import { useState, useTransition } from 'react'

import { type View, VIEW_PREFERENCE, VIEWS } from '@/lib/dashboard'

const ICONS = { bento: Layout, kerja: Clipboard, laporan: ListBox }

/** Pilihan tampilan dasbor. Tersimpan di akun, jadi sama di HP dan laptop serta tidak memengaruhi pengurus lain. */
export function ViewSwitcher({ view }: { view: View }) {
  const { setPreference } = usePreferences()
  const router = useRouter()
  const [pending, start] = useTransition()
  const [picked, setPicked] = useState(view)
  const [failed, setFailed] = useState(false)

  const choose = (next: View) => {
    setPicked(next)
    setFailed(false)
    start(async () => {
      try {
        await setPreference(VIEW_PREFERENCE, next)
        router.refresh()
      } catch {
        setPicked(view)
        setFailed(true)
      }
    })
  }

  return (
    <fieldset className="hm-views" aria-busy={pending}>
      <legend className="hm-sr">Tampilan dasbor</legend>
      {VIEWS.map((v) => {
        const Icon = ICONS[v.value]
        return (
          <label key={v.value} title={`${v.label}: ${v.hint}`}>
            <input type="radio" name="tampilan" value={v.value} checked={picked === v.value} onChange={() => choose(v.value)} />
            <Icon aria-hidden="true" />
            <span className="hm-sr">{v.label}</span>
          </label>
        )
      })}
      {failed && (
        <p role="alert" className="hm-views__error">
          Tampilan belum tersimpan. Periksa koneksi, lalu pilih lagi.
        </p>
      )}
    </fieldset>
  )
}
