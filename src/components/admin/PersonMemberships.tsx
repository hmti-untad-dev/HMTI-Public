'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import { programNames, roleLabel } from '@/lib/format'

type Row = { id: number; title?: string; position: string; period?: { year?: number; cabinetName?: string | null } | number; department?: { name?: string } | number | null; picOf?: (number | { name: string; shortName?: string | null })[] | null }

/** Daftar jabatan orang ini di setiap periode (dari Keanggotaan), dengan tautan untuk mengubah atau menambah. */
export function PersonMemberships() {
  const { id } = useDocumentInfo()
  const [rows, setRows] = useState<Row[] | null>(null)

  useEffect(() => {
    if (!id) return
    const q = new URLSearchParams({ 'where[person][equals]': String(id), depth: '1', limit: '50', sort: '-createdAt' })
    fetch(`/api/memberships?${q}`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : { docs: [] }))
      .then((d) => setRows(d.docs ?? []))
      .catch(() => setRows([]))
  }, [id])

  const yearOf = (r: Row) => (typeof r.period === 'object' ? (r.period?.year ?? 0) : 0)

  return (
    <div className="field-type hm-jabatan">
      <p className="field-label">Jabatan per periode</p>
      {!id ? (
        <p className="hm-empty">Simpan data orang ini dulu, lalu tambahkan jabatannya lewat Keanggotaan.</p>
      ) : rows === null ? (
        <p className="hm-empty">Memuat…</p>
      ) : rows.length === 0 ? (
        <p className="hm-empty">Belum punya jabatan di periode mana pun.</p>
      ) : (
        <ul className="hm-jabatan__list">
          {[...rows]
            .sort((a, b) => yearOf(b) - yearOf(a))
            .map((r) => (
              <li key={r.id}>
                <span className="hm-jabatan__year">{yearOf(r) || '–'}</span>
                <a href={`/admin/collections/memberships/${r.id}`}>
                  {roleLabel(r.position, null, programNames(r.picOf))}
                  {typeof r.department === 'object' && r.department?.name ? ` · ${r.department.name}` : ''}
                </a>
              </li>
            ))}
        </ul>
      )}
      {id ? (
        <a className="hm-help-inline" href={`/admin/collections/memberships/create`}>
          + Tambah jabatan di Keanggotaan
        </a>
      ) : null}
    </div>
  )
}
