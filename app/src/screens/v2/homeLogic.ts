// Pure helpers for the v2 Home. India time on purpose: the shop's day is IST whatever the phone says.
const IST_MS = 330 * 60 * 1000

export type Phase = 'morning' | 'day' | 'evening'

/** Before 11 am: morning (yesterday first). 11 am–8 pm: day. 8 pm–midnight: evening (close the day). */
export function dayPhase(now: Date): Phase {
  const ist = new Date(now.getTime() + IST_MS)
  const mins = ist.getUTCHours() * 60 + ist.getUTCMinutes()
  if (mins < 11 * 60) return 'morning'
  if (mins < 20 * 60) return 'day'
  return 'evening'
}

/** India date as YYYY-MM-DD, `shift` days away (−1 = yesterday). */
export function istDay(now: Date, shift = 0): string {
  return new Date(now.getTime() + IST_MS + shift * 86_400_000).toISOString().slice(0, 10)
}

/** Today against yesterday. Null when yesterday had no sales (nothing honest to compare). */
export function vsYesterday(today: number, yday: number | null | undefined): { dir: 'up' | 'down' | 'same'; gap: number } | null {
  if (!yday) return null
  const gap = Math.round(today - yday)
  return gap > 0 ? { dir: 'up', gap } : gap < 0 ? { dir: 'down', gap: -gap } : { dir: 'same', gap: 0 }
}

export type DayPt = { day: string; sales: number; bills: number }
export type Bar = { day: string; sales: number; today: boolean }
// The last 7 IST days ending today, oldest first. Today's bar uses the live total from today_summary.
export function weekBars(series: DayPt[], now: Date, todaySales: number) {
  const byDay = new Map(series.map((p) => [p.day, +p.sales]))
  const days: Bar[] = []
  for (let i = 6; i >= 0; i--) {
    const day = istDay(now, -i)
    days.push({ day, sales: i === 0 ? todaySales : byDay.get(day) ?? 0, today: i === 0 })
  }
  const total = days.reduce((s, d) => s + d.sales, 0)
  const max = Math.max(0, ...days.map((d) => d.sales))
  const best = max > 0 ? days.find((d) => d.sales === max) ?? null : null
  return { days, total, max, best }
}
