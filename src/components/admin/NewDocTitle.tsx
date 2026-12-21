'use client'

import { useConfig, useDocumentInfo, useDocumentTitle, useTranslation } from '@payloadcms/ui'
import { getTranslation } from '@payloadcms/translations'
import { useEffect } from 'react'

/** Isian baru berjudul "Kas baru", "Berita baru", dst., bukan "[Tanpa Judul]" bawaan Payload. */
export function NewDocTitle() {
  const { id, collectionSlug } = useDocumentInfo()
  const { title, setDocumentTitle } = useDocumentTitle()
  const { getEntityConfig } = useConfig()
  const { i18n, t } = useTranslation()
  const label = collectionSlug ? getTranslation(getEntityConfig({ collectionSlug }).labels.singular, i18n) : ''
  const empty = !id && title === `[${t('general:untitled')}]`

  useEffect(() => {
    if (!empty || !label) return
    // Payload memasang judulnya pada saat yang sama dengan efek ini, jadi judul kita dipasang sesudahnya.
    const timer = setTimeout(() => setDocumentTitle(`${label} baru`))
    return () => clearTimeout(timer)
  }, [empty, label, setDocumentTitle])
  return null
}
