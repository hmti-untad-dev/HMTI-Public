import type { GlobalConfig } from 'payload'
import { anyone, hasRole } from '../access'
import { CURSORS } from '../lib/cursors'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  typescript: { interface: 'SiteSetting' },
  label: 'Pengaturan Situs',
  admin: { group: 'Sistem' },
  access: { read: anyone, update: hasRole('humas', 'sekretaris') },
  fields: [
    {
      // Tab tanpa nama: hanya pengelompokan tampilan, struktur data tetap sama.
      type: 'tabs',
      tabs: [
        {
          label: 'Identitas',
          description: 'Nama, slogan, dan logo yang dipakai di seluruh situs.',
          fields: [
        { name: 'orgName', type: 'text', label: 'Nama organisasi', defaultValue: 'HMTI' },
        { name: 'orgFullName', type: 'text', label: 'Nama lengkap', defaultValue: 'Himpunan Mahasiswa Teknik Informatika' },
        { name: 'tagline', type: 'text', label: 'Tagline' },
        { name: 'motto', type: 'text', label: 'Jargon / motto', defaultValue: 'We Make A Better Future', admin: { description: 'Jargon himpunan, tampil di beranda, Tentang, dan footer.' } },
        { name: 'logo', type: 'upload', relationTo: 'media', label: 'Logo' },
          ],
        },
        {
          label: 'Beranda',
          description: 'Bagian paling atas halaman beranda.',
          fields: [
        {
          name: 'hero',
          type: 'group',
          label: 'Hero beranda',
          fields: [
            { name: 'headline', type: 'text', label: 'Judul' },
            { name: 'subheadline', type: 'textarea', label: 'Sub-judul', admin: { description: 'Baris pertama tampil lebih besar. Baris kedua (tekan Enter) tampil kecil di atas tombol.' } },
            { name: 'image', type: 'upload', relationTo: 'media', label: 'Gambar' },
            { name: 'ctaLabel', type: 'text', label: 'Teks tombol' },
            { name: 'ctaHref', type: 'text', label: 'Link tombol' },
          ],
        },
          ],
        },
        {
          label: 'Tentang',
          fields: [
        {
          name: 'about',
          type: 'group',
          label: 'Tentang',
          fields: [
            { name: 'history', type: 'richText', label: 'Sejarah' },
            { name: 'anthem', type: 'upload', relationTo: 'media', label: 'Lagu / Mars (audio)' },
            { name: 'anthemTitle', type: 'text', label: 'Judul lagu' },
          ],
        },
          ],
        },
        {
          label: 'Kontak & sosial',
          fields: [
        {
          name: 'contact',
          type: 'group',
          label: 'Kontak',
          fields: [
            { name: 'email', type: 'email', label: 'Email' },
            { name: 'phone', type: 'text', label: 'Nomor telepon / WhatsApp' },
            { name: 'address', type: 'textarea', label: 'Alamat sekretariat' },
            { name: 'mapUrl', type: 'text', label: 'Link peta' },
          ],
        },
        {
          name: 'socials',
          type: 'array',
          label: 'Media sosial',
          labels: { singular: 'Akun', plural: 'Akun media sosial' },
          admin: { description: 'Tampil sebagai ikon di footer dan halaman Kontak. Seret untuk mengubah urutan.' },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'platform', type: 'text', label: 'Platform', required: true, admin: { width: '35%', description: 'Mis. Instagram, TikTok, YouTube.' } },
                { name: 'url', type: 'text', label: 'Tautan', required: true, admin: { width: '65%', description: 'Salin dari bilah alamat, diawali https://' } },
              ],
            },
          ],
        },
          ],
        },
        {
          label: 'Tampilan',
          description: 'Gaya kursor tetikus untuk pengunjung.',
          fields: [
        {
          name: 'cursor',
          type: 'select',
          label: 'Kursor',
          defaultValue: 'bawaan',
          options: CURSORS.map((c) => ({ label: c.label, value: c.value })),
          admin: {
            description: 'Kursor tetikus untuk semua pengunjung. Arahkan tetikus ke kotak pilihan untuk mencobanya. Di layar sentuh tidak ada kursor, jadi tidak berpengaruh.',
            components: { Field: '/components/admin/CursorPicker#CursorPicker' },
          },
        },
          ],
        },
      ],
    },
  ],
}
