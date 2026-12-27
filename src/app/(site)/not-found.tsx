import { NotFoundView } from '@/components/status/NotFoundView'

/** Data yang tidak ditemukan di rute yang ada (mis. slug salah). Alamat tanpa rute memakai app/global-not-found.tsx. */
export default function NotFound() {
  return <NotFoundView />
}
