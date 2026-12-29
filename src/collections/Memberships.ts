import type { CollectionConfig } from 'payload'
import { anyone, hasRole } from '../access'
import { programNames, roleLabel } from '../lib/format'

export const POSITIONS = [
  { label: 'Ketua Umum', value: 'ketua' },
  { label: 'Ketua I', value: 'ketua1' },
  { label: 'Ketua II', value: 'ketua2' },
  { label: 'Sekretaris Umum', value: 'sekum' },
  { label: 'Wakil Sekretaris Umum', value: 'wasekum' },
  { label: 'Bendahara Umum', value: 'bendum' },
  { label: 'Koordinator Departemen', value: 'koordinator' },
  { label: 'Anggota', value: 'anggota' },
  { label: 'Pembina', value: 'pembina' },
  { label: 'Badan Pengawas Organisasi', value: 'pengawas' },
]

/** Orang × periode × departemen × jabatan. Departemen kosong = BPH (Koordinator tanpa departemen tampil di grup tersendiri). */
export const Memberships: CollectionConfig = {
  slug: 'memberships',
  typescript: { interface: 'Membership' },
  labels: { singular: 'Keanggotaan', plural: 'Keanggotaan' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['person', 'position', 'picOf', 'department', 'period', 'order'],
    group: 'Kepengurusan',
    // Tab periode di atas daftar; bisa juga dikelompokkan per departemen lewat tombol "Kelompokkan".
    components: { beforeListTable: ['/components/admin/PeriodTabs#PeriodTabs'] },
    groupBy: true,
    pagination: { defaultLimit: 100 },
  },
  hooks: {
    // Judul otomatis "Nama · Jabatan · Tahun" agar mudah dikenali di daftar, pencarian, dan log aktivitas.
    beforeChange: [
      async ({ data, req, originalDoc }) => {
        const personId = data.person ?? originalDoc?.person
        const periodId = data.period ?? originalDoc?.period
        const id = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : (v as number))
        const [person, period] = await Promise.all([
          personId ? req.payload.findByID({ collection: 'people', id: id(personId), depth: 0, req }).catch(() => null) : null,
          periodId ? req.payload.findByID({ collection: 'periods', id: id(periodId), depth: 0, req }).catch(() => null) : null,
        ])
        const picIds = ((data.picOf ?? originalDoc?.picOf ?? []) as unknown[]).map(id)
        const programs = picIds.length ? (await req.payload.find({ collection: 'programs', where: { id: { in: picIds } }, limit: picIds.length, depth: 0, req })).docs : []
        const position = data.position ?? originalDoc?.position
        data.title = [person?.name, position && roleLabel(position, null, programNames(picIds.flatMap((v) => programs.find((p) => p.id === v) ?? []))), period?.year].filter(Boolean).join(' · ')
        return data
      },
    ],
  },
  access: {
    read: anyone,
    create: hasRole('sekretaris'),
    update: hasRole('sekretaris'),
    delete: hasRole('sekretaris'),
  },
  fields: [
    { name: 'title', type: 'text', label: 'Judul', admin: { hidden: true } },
    {
      type: 'row',
      fields: [
        { name: 'person', type: 'relationship', relationTo: 'people', label: 'Orang', required: true, index: true, admin: { width: '60%', description: 'Ketik nama untuk mencari. Belum ada? Tambahkan dulu di Anggota.' } },
        { name: 'period', type: 'relationship', relationTo: 'periods', label: 'Periode', required: true, index: true, admin: { width: '40%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'position', type: 'select', label: 'Jabatan', required: true, options: POSITIONS, admin: { width: '35%' } },
        {
          name: 'department',
          type: 'relationship',
          relationTo: 'departments',
          label: 'Departemen',
          index: true,
          admin: { width: '45%', description: 'Kosongkan untuk BPH, BPO, dan Pembina.' },
        },
        { name: 'order', type: 'number', label: 'Urutan', defaultValue: 0, admin: { width: '20%' } },
      ],
    },
    {
      name: 'picOf',
      type: 'relationship',
      relationTo: 'programs',
      hasMany: true,
      label: 'PIC proker',
      admin: {
        condition: (d) => d?.position === 'anggota',
        description: 'Isi bila orang ini penanggung jawab (PJ/PIC) sebuah proker di periode ini. Sebutannya di situs menjadi mis. "PIC I-Fest", bukan "Anggota". Boleh lebih dari satu. Prokernya belum ada? Tambahkan dulu di Program Kerja.',
      },
    },
    { name: 'photoOverride', type: 'upload', relationTo: 'media', label: 'Foto khusus periode ini', admin: { description: 'Isi bila foto orang ini di periode ini berbeda dari periode lain (mis. foto 2025 lain dengan 2026). Kosong: memakai foto di data Anggota, yang tampil di setiap periode tanpa foto khusus.' } },
    {
      name: 'photoFocus',
      type: 'group',
      label: 'Fokus foto',
      admin: {
        description: 'Untuk foto khusus periode ini yang berisi lebih dari satu orang: pilih wajah orang ini. Tanpa foto khusus, fokus dari data Anggota yang dipakai.',
        components: { Field: { path: '/components/admin/FocusPicker#FocusPicker', clientProps: { photoField: 'photoOverride' } } },
      },
      fields: [
        { name: 'x', type: 'number', min: 0, max: 100 },
        { name: 'y', type: 'number', min: 0, max: 100 },
        { name: 'zoom', type: 'number', min: 1, max: 6 },
      ],
    },
    {
      name: 'photoIsPoster',
      type: 'checkbox',
      label: 'Foto berupa poster',
      defaultValue: false,
      admin: { description: 'Centang bila fotonya poster yang sudah memuat nama dan jabatan, supaya teks tidak ditumpuk dua kali di halaman Kepengurusan.' },
    },
  ],
}
