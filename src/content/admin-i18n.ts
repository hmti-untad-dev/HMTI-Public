/**
 * Terjemahan Indonesia untuk editor teks (Lexical). Paket @payloadcms/richtext-lexical belum menyertakan bahasa
 * Indonesia, sehingga tanpa ini admin menampilkan kunci mentah seperti "lexical:general:placeholder".
 * Dipasang lewat i18n.translations di payload.config.ts.
 */
export const LEXICAL_ID = {
  general: {
    placeholder: 'Mulai menulis, atau ketik "/" untuk memilih judul, daftar, gambar…',
    slashMenuBasicGroupLabel: 'Dasar',
    slashMenuListGroupLabel: 'Daftar',
    toolbarItemsActive: '{{count}} aktif',
  },
  paragraph: { label: 'Paragraf', label2: 'Teks biasa' },
  heading: { label: 'Judul {{headingLevel}}' },
  orderedList: { label: 'Daftar bernomor' },
  unorderedList: { label: 'Daftar berpoin' },
  checklist: { label: 'Daftar centang' },
  blockquote: { label: 'Kutipan' },
  horizontalRule: { label: 'Garis pemisah' },
  link: { label: 'Tautan', loadingWithEllipsis: 'Memuat…' },
  upload: { label: 'Gambar / berkas' },
  relationship: { label: 'Tautan ke konten lain' },
  indent: { decreaseLabel: 'Kurangi indentasi', increaseLabel: 'Tambah indentasi' },
  align: { alignCenterLabel: 'Rata tengah', alignJustifyLabel: 'Rata kiri-kanan', alignLeftLabel: 'Rata kiri', alignRightLabel: 'Rata kanan' },
  blocks: { label: 'Blok', inlineBlocks: { create: 'Buat {{label}}', edit: 'Ubah {{label}}', label: 'Blok sebaris', remove: 'Hapus {{label}}' } },
  textState: { defaultStyle: 'Gaya bawaan' },
}
