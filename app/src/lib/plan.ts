import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// The shop's current plan, from my_plan() (migrations 0033, 0040). The server enforces limits; this only drives what the app shows.
// Cached in memory + localStorage so screens render at once; refreshed on open, on focus, and every 5 min while visible (kept low for slow networks and server load).
export type PlanInfo = {
  plan: string; name: string; source: 'paid' | 'trial' | 'pilot' | 'free'; ends_on: string | null; in_grace: boolean; days_left: number | null
  limits: Record<string, number | undefined>; features: string[]; usage: { receipts: number; sarvam_sec: number; ai_today: number; phones: number }
  is_pilot: boolean; plans: { id: string; name: string; month: number; quarter?: number | null; year: number | null; limits: Record<string, number | undefined>; features: string[] }[]
  /** the free week a busy pilot shop earned (once) */ trial?: { starts_on: string; ends_on: string } | null
  request: { plan: string; cycle: 'month' | 'quarter' | 'year'; at: string } | null; contact: { name: string | null; phone: string | null } | null
}

const KEY = 'omni-plan'
let cached: PlanInfo | null = (() => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') } catch { return null } })()
const subs = new Set<(p: PlanInfo | null) => void>()
let inflight: Promise<void> | null = null

export function refreshPlan() {
  inflight ??= (async () => {
    const { data, error } = await supabase.rpc('my_plan')
    if (!error && data) { cached = data as PlanInfo; try { localStorage.setItem(KEY, JSON.stringify(cached)) } catch { /* full */ } subs.forEach((f) => f(cached)) }
  })().finally(() => { inflight = null })
  return inflight
}
export const clearPlanCache = () => { cached = null; try { localStorage.removeItem(KEY) } catch { /* ignore */ } }

// Paid plans the shop can ask for: Pilot Plus only for pilot shops.
export const offerFor = (p: PlanInfo) => p.plans.filter((x) => x.month > 0 && (x.id !== 'pilot_pro' || p.is_pilot))
/** First day (India date) this plan shows in bills and hisaab, or null for everything. Only the screen is limited: nothing is deleted, and a khata is never cut. */
export const historyFrom = (p: PlanInfo | null) => (p?.limits.history_days ? new Date(Date.now() + 5.5 * 3600e3 - (p.limits.history_days - 1) * 86400e3).toISOString().slice(0, 10) : null)
/** May this phone save bills with the net down? Paid only. Plan never loaded on this phone: yes, so a bill is never lost. */
export const offlineOk = () => !cached || cached.features.includes('offline')
/** Days left of the free week, today included; null when it is not running. */
export const trialLeft = (p: PlanInfo | null) => (p?.source === 'trial' && p.days_left != null ? p.days_left + 1 : null)

export function usePlan() {
  const [p, setP] = useState<PlanInfo | null>(cached)
  useEffect(() => {
    subs.add(setP)
    refreshPlan()
    const tick = setInterval(() => { if (document.visibilityState === 'visible') refreshPlan() }, 300_000)
    const onFocus = () => refreshPlan()
    window.addEventListener('focus', onFocus)
    return () => { subs.delete(setP); clearInterval(tick); window.removeEventListener('focus', onFocus) }
  }, [])
  return { plan: p, has: (f: string) => !!p?.features.includes(f), reload: refreshPlan }
}
