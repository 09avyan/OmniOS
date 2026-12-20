import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// The shop's current plan, from my_plan() (migration 0033). The server enforces limits; this only drives what the app shows.
// Cached in memory + localStorage so screens render at once; refreshed on open, on focus, and every 5 min while visible (kept low for slow networks and server load).
export type PlanInfo = {
  plan: string; name: string; source: 'paid' | 'pilot' | 'free'; ends_on: string | null; in_grace: boolean; days_left: number | null
  limits: Record<string, number>; features: string[]; usage: { receipts: number; sarvam_sec: number; ai_today: number; phones: number }
  is_pilot: boolean; plans: { id: string; name: string; month: number; year: number | null; limits: Record<string, number>; features: string[] }[]
  request: { plan: string; cycle: 'month' | 'year'; at: string } | null; contact: { name: string | null; phone: string | null } | null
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

// Paid plans the shop can ask for: pilot shops see Pilot Pro, everyone sees Plus and Pro.
export const offerFor = (p: PlanInfo) => p.plans.filter((x) => x.month > 0 && (x.id !== 'pilot_pro' || p.is_pilot))
export const isPaid = (p: PlanInfo | null) => p?.source === 'paid'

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
