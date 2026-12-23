import type { Shop } from '../admin/Parts'

export type Health = 'busy' | 'slow' | 'quiet' | 'never' | 'paused'
const DAY = 864e5
/** How a shop is doing, from the last time it was used: 2 days = busy, up to 7 = slowing down, more = quiet. */
export function healthOf(s: Pick<Shop, 'status' | 'last_active'>, now = Date.now()): Health {
  if (s.status !== 'active') return 'paused'
  if (!s.last_active) return 'never'
  const d = (now - new Date(s.last_active).getTime()) / DAY
  return d <= 2 ? 'busy' : d <= 7 ? 'slow' : 'quiet'
}
export const HEALTH: [Health, string, string][] = [['busy', 'Busy', 'Used in the last 2 days'], ['slow', 'Slowing', 'Last used 3 to 7 days ago'], ['quiet', 'Quiet', 'Not used for over 7 days'], ['never', 'Never started', 'Made, never used'], ['paused', 'Paused', 'Switched off by you']]

/** This stretch against the one before it; null when there is nothing before to compare with. */
export function change(all: number[], days: number): { now: number; pct: number | null } {
  const add = (a: number[]) => a.reduce((t, x) => t + x, 0)
  const now = add(all.slice(-days)), prev = all.slice(-days * 2, -days)
  const p = prev.length === days ? add(prev) : 0
  return { now, pct: p > 0 ? Math.round(((now - p) / p) * 100) : null }
}
