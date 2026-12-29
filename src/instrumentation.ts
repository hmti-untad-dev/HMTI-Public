/** Dijalankan Next sekali saat server menyala. Tanpa SMTP (mis. di laptop) pengingat email mati. */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    if (!process.env.SMTP_HOST) return
    const { scheduleProkerReminder } = await import('./lib/proker-reminder-send')
    scheduleProkerReminder()
  }
}
