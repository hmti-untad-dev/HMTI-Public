import type { DefaultServerCellComponentProps } from 'payload'

import { balanceOf, rupiah } from '@/lib/finance'
import { loadLedger } from '@/lib/finance-data'

/** Daftar kas: saldo sekarang dari semua transaksi yang sudah tercatat. Hanya tampil bagi yang boleh membaca kas. */
export async function BalanceCell({ payload, rowData }: DefaultServerCellComponentProps) {
  const { accounts, txs } = await loadLedger(payload)
  return <strong className="hm-money">{rupiah(balanceOf(accounts, txs, Number(rowData?.id)))}</strong>
}

export function ActiveCell({ cellData }: { cellData?: boolean | null }) {
  return <span>{cellData ? 'Ya' : 'Tidak'}</span>
}

/** Bukti: gambar kecil, keterangan, dan nama berkasnya dalam satu sel. */
export function FileCell({ rowData }: DefaultServerCellComponentProps) {
  const image = String(rowData?.mimeType ?? '').startsWith('image/')
  const name = String(rowData?.filename ?? '')
  return (
    <a className="hm-berkas" href={`/admin/collections/finance-files/${rowData?.id}`}>
      {image && rowData?.url ? (
        // eslint-disable-next-line @next/next/no-img-element -- berkas privat, tidak lewat pengoptimal gambar
        <img src={String(rowData.url)} alt="" loading="lazy" />
      ) : (
        <span className="hm-berkas__type">{name.split('.').pop()?.toUpperCase()}</span>
      )}
      <span>
        <strong>{rowData?.label ? String(rowData.label) : name}</strong>
        {rowData?.label ? <small>{name}</small> : null}
      </span>
    </a>
  )
}
