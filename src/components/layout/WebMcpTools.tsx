'use client'

import { useEffect } from 'react'

import { sendContactMessage } from '@/app/actions/contact'

type ModelContext = {
  registerTool: (tool: {
    name: string
    description: string
    inputSchema: Record<string, unknown>
    execute: (input: Record<string, unknown>) => Promise<unknown>
  }) => unknown
}

/**
 * WebMCP: memberi tahu agen AI di browser bahwa situs punya aksi "kirim pesan ke HMTI", memakai server action yang
 * sama dengan form Kontak (validasi, honeypot, batas laju, dan email ke admin tetap berlaku). Hanya aktif bila browser
 * menyediakan navigator.modelContext; di browser biasa komponen ini tidak melakukan apa-apa.
 */
export function WebMcpTools() {
  useEffect(() => {
    const mc = (navigator as Navigator & { modelContext?: ModelContext }).modelContext
    if (!mc?.registerTool) return
    try {
      mc.registerTool({
        name: 'kirim_pesan_hmti',
        description: 'Kirim pesan ke pengurus HMTI UNTAD (Himpunan Mahasiswa Teknik Informatika Universitas Tadulako). Balasan dikirim ke email pengirim.',
        inputSchema: {
          type: 'object',
          properties: {
            name: { type: 'string', description: 'Nama pengirim' },
            email: { type: 'string', description: 'Email pengirim untuk balasan' },
            phone: { type: 'string', description: 'Nomor telepon/WhatsApp (opsional)' },
            topic: { type: 'string', description: 'Topik pesan (opsional)' },
            message: { type: 'string', description: 'Isi pesan, minimal 10 karakter' },
          },
          required: ['name', 'email', 'message'],
        },
        execute: async (input) =>
          sendContactMessage({
            name: String(input.name ?? ''),
            email: String(input.email ?? ''),
            phone: input.phone ? String(input.phone) : undefined,
            topic: input.topic ? String(input.topic) : undefined,
            message: String(input.message ?? ''),
            source: 'kontak',
          }),
      })
    } catch {
      // API WebMCP masih eksperimental; kegagalan mendaftar tidak boleh mengganggu halaman.
    }
  }, [])
  return null
}
