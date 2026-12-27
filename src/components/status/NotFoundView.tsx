import { BackLink } from '@/components/ui/BackLink'
import { Button } from '@/components/ui/Button'
import { StatusView } from './StatusView'

export function NotFoundView() {
  return (
    <StatusView
      code="404"
      title="Halaman ini tidak ada"
      text="Alamatnya mungkin salah ketik, atau halamannya sudah dipindahkan."
      actions={
        <>
          <Button href="/">Ke beranda</Button>
          <BackLink className="ml-0 px-3" />
        </>
      }
    />
  )
}
