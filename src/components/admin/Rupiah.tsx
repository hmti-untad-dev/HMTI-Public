import { rupiah } from '@/lib/finance'

/** Sel tabel: 1500000 -> Rp1.500.000. */
export function RupiahCell({ cellData }: { cellData?: number | null }) {
  return <span className="hm-money">{typeof cellData === 'number' ? rupiah(cellData) : '-'}</span>
}
