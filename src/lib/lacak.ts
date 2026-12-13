import { getClient } from '@/lib/data'
import type { Letter, ServiceRequest } from '@/payload-types'

/** Format kode pelacakan dan email yang sah untuk mencari permintaan. */
export const isTrackable = (code: string, email: string) => /^HMTI-[0-9A-F]{8}$/.test(code) && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)

/** Permintaan layanan berdasarkan kode pelacakan + email pemohon; keduanya harus cocok. Hanya dipakai di server. */
export async function findRequest(code: string, email: string): Promise<ServiceRequest | undefined> {
  const payload = await getClient()
  const { docs } = await payload.find({
    collection: 'service-requests',
    where: { and: [{ trackingCode: { equals: code } }, { applicantEmail: { equals: email } }] },
    limit: 1,
    depth: 1,
  })
  return docs[0]
}

/** Berkas hasil baru terbuka untuk pemohon setelah status Selesai, supaya draf tidak ikut terunduh. */
export function resultFileOf(doc: ServiceRequest): Letter | null {
  return doc.status === 'selesai' && doc.resultFile && typeof doc.resultFile === 'object' && doc.resultFile.filename ? doc.resultFile : null
}
