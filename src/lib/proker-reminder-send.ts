import { mkdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

import config from '@payload-config'
import { getPayload } from 'payload'

import { dayKey } from './activity-core'
import { dataPath } from './data-dir'
import { buildReminder, weekOf } from './proker-reminder'

const HOUR = 3_600_000
const hourFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Makassar', hour: '2-digit', hourCycle: 'h23' })

/**
 * Kirim pengingat proker ke email himpunan (Pengaturan Situs > Kontak), paling banyak sekali per minggu.
 * Penandanya satu berkas per minggu di folder data: dibuat dengan "wx" sehingga hanya satu proses yang menang walau
 * hosting menjalankan beberapa proses, dan dihapus lagi bila pengiriman gagal supaya dicoba ulang.
 */
export async function sendProkerReminder(now = new Date()): Promise<'terkirim' | 'dilewati'> {
  const hour = Number(hourFmt.format(now))
  if (hour < 7 || hour >= 20) return 'dilewati'
  const today = dayKey(now)
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'editions',
    where: { status: { in: ['rencana', 'berjalan'] } },
    select: { title: true, status: true, startDate: true, endDate: true },
    depth: 0,
    pagination: false,
  })
  const mail = buildReminder(
    docs.map((e) => ({ title: e.title, status: e.status, start: e.startDate ? dayKey(e.startDate) : null, end: e.endDate ? dayKey(e.endDate) : null })),
    today,
  )
  if (!mail) return 'dilewati'
  const to = (await payload.findGlobal({ slug: 'site-settings', depth: 0 })).contact?.email
  if (!to) return 'dilewati'

  const mark = dataPath('pengingat', `proker-${weekOf(today)}.txt`)
  await mkdir(path.dirname(mark), { recursive: true })
  try {
    await writeFile(mark, now.toISOString(), { flag: 'wx' })
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'EEXIST') return 'dilewati'
    throw e
  }
  try {
    await payload.sendEmail({ to, ...mail })
  } catch (e) {
    await unlink(mark).catch(() => {})
    throw e
  }
  return 'terkirim'
}

/** Periksa semenit setelah server menyala lalu tiap jam. Hosting menidurkan server yang sepi, jadi cek pertama yang paling sering bekerja. */
export function scheduleProkerReminder() {
  const run = () => sendProkerReminder().catch((e) => console.error('Pengingat proker gagal dikirim:', e instanceof Error ? e.message : e))
  setTimeout(run, 60_000).unref()
  setInterval(run, HOUR).unref()
}
