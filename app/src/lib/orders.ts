import { useEffect, useState } from 'react'
import type { Lang } from './i18n'
import { visibleInterval } from './poll'
import { supabase } from './supabase'
import { notifyFx } from './feedback'
import { markDirty } from './swr'

// The life of an online order: new -> accepted / packing -> ready -> done (billed). Rejected and cancelled end it early.
export type Stage = 'new' | 'pack' | 'ready' | 'old'
export const STAGES: Stage[] = ['new', 'pack', 'ready', 'old']
export const stageOf = (status: string): Stage => status === 'new' ? 'new' : status === 'accepted' || status === 'packing' ? 'pack' : status === 'ready' || status === 'billing' ? 'ready' : 'old'
/** The number both sides see, so a customer at the counter and the packed bag can be matched. */
export const orderCode = (token: string) => token.replace(/[^A-Za-z0-9]/g, '').slice(0, 4).toUpperCase()

type L3 = Record<Lang, string>
export type Reason = { id: string; when: Stage[]; text: L3 }
/** Why the shop closes an order. The words are what is stored, so the customer's page can find them again in its own language. */
export const REASONS: Reason[] = [
  { id: 'oos', when: ['new', 'pack', 'ready'], text: { hinglish: 'Saaman khatam', hi: 'सामान खत्म', en: 'Out of stock' } },
  { id: 'nocollect', when: ['ready'], text: { hinglish: 'Koi lene nahi aaya', hi: 'कोई लेने नहीं आया', en: 'Not collected' } },
  { id: 'closed', when: ['new', 'pack'], text: { hinglish: 'Dukaan band hai', hi: 'दुकान बंद है', en: 'Shop is closed' } },
  { id: 'time', when: ['new', 'pack'], text: { hinglish: 'Abhi time nahi', hi: 'अभी समय नहीं', en: 'No time right now' } },
  { id: 'noreply', when: [], text: { hinglish: 'Dukaan se jawab nahi aaya', hi: 'दुकान से जवाब नहीं आया', en: 'No reply from the shop' } }, // the server closes it (0043)
  { id: 'asked', when: ['new', 'pack', 'ready'], text: { hinglish: 'Grahak ne mana kiya', hi: 'ग्राहक ने मना किया', en: 'Customer asked to cancel' } },
]
export const reasonOf = (stored: string | null) => stored ? REASONS.find((r) => Object.values(r.text).includes(stored)) ?? null : null

/** Phones that ordered before and never came: 10-digit number -> how many times. */
export async function noShows(): Promise<Record<string, number>> {
  const { data } = await supabase.from('orders').select('phone').eq('status', 'rejected').in('reason', Object.values(REASONS.find((r) => r.id === 'nocollect')!.text)).limit(1000)
  return countPhones((data ?? []) as { phone: string }[])
}
export const phone10 = (p: string) => p.replace(/\D/g, '').slice(-10)
export const countPhones = (rows: { phone: string }[]) => rows.reduce<Record<string, number>>((a, r) => { const p = phone10(r.phone); a[p] = (a[p] ?? 0) + 1; return a }, {})
/** Whole minutes left until a time, never below 0. */
export const minsLeft = (iso: string, now = Date.now()) => Math.max(0, Math.ceil((+new Date(iso) - now) / 60000))
export const READY_IN = [15, 30, 60]

/** Which items of an order are already in the bag. Kept on the phone, so leaving the page does not lose the ticks. */
const PACKED = 'omni-packed'
type Ticks = Record<string, string[]>
const ticks = (): Ticks => { try { return JSON.parse(localStorage.getItem(PACKED) ?? '{}') } catch { return {} } }
export const packedOf = (order: string) => new Set(ticks()[order] ?? [])
export function savePacked(order: string, ids: Set<string>) {
  const all = ticks()
  delete all[order]
  const keep = Object.entries(all).slice(-30) // old orders fall off
  if (ids.size) keep.push([order, [...ids]])
  try { localStorage.setItem(PACKED, JSON.stringify(Object.fromEntries(keep))) } catch { /* private mode */ }
}

// ---------- open orders and other phones' changes, shared by every screen: one question every 30 s while the app is on screen ----------
export type Counts = Record<'new' | 'pack' | 'ready' | 'inbox', number>
/** What just came in; on the first look, what was already waiting. */
export type Alert = { orders: number; messages: number; at: number }
let counts: Counts = { new: 0, pack: 0, ready: 0, inbox: 0 }
let seen: Set<string> | null = null
let lastCheck = 0
let rung = 0
let rev: number | null = null // the shop's change number (migration 0053)
let stopPoll: (() => void) | undefined
const subs = new Set<(c: Counts) => void>()
const arrivals = new Set<(a: Alert) => void>()

/** New orders not seen before. Null = first look since the app opened: everything that waits. */
export function unseen(before: Set<string> | null, now: string[]) { return before ? now.filter((id) => !before.has(id)).length : now.length }

const check = (force = false) => {
  if (!force && Date.now() - lastCheck < 25000) return
  lastCheck = Date.now()
  void supabase.rpc('shop_pulse').then(({ data, error }) => {
    if (error || !data) return
    const p = data as { rev: number; inbox?: number; orders: { id: string; status: string }[] }
    // something was saved since the last look, by this phone or another one: open screens fetch again, nobody works on old numbers
    if (rev !== null && p.rev !== rev) { markDirty(); void import('./shop').then((m) => m.invalidateShop()); window.dispatchEvent(new Event('omni-synced')) }
    rev = p.rev
    const rows = p.orders, next: Counts = { new: 0, pack: 0, ready: 0, inbox: p.inbox ?? 0 }
    rows.forEach((r) => { next[stageOf(r.status) as 'new']++ })
    const fresh = unseen(seen, rows.filter((r) => r.status === 'new').map((r) => r.id))
    const messages = seen ? Math.max(0, next.inbox - counts.inbox) : next.inbox
    seen = new Set(rows.map((r) => r.id))
    counts = next; subs.forEach((f) => f(next))
    if (fresh) rung = Date.now()
    // still nobody answered: ring again every 5 minutes, like the notification does
    else if (next.new && Date.now() - rung > 3e5) { rung = Date.now(); notifyFx('order') }
    if (fresh || messages) { notifyFx(fresh ? 'order' : 'message'); arrivals.forEach((f) => f({ orders: fresh, messages, at: Date.now() })) }
  })
}
/** Ask again now: after the shop moved an order, so the badges are right at once. */
export const refreshOrders = () => check(true)

export function useOrderCounts() {
  const [c, setC] = useState(counts)
  useEffect(() => {
    subs.add(setC)
    if (!stopPoll) stopPoll = visibleInterval(check, 30000)
    return () => { subs.delete(setC); if (!subs.size && stopPoll) { stopPoll(); stopPoll = undefined } }
  }, [])
  return c
}
export const useNewOrders = () => useOrderCounts().new
/** Runs when orders or messages come in while the app is open, and once at the start when some wait. */
export function useOrderAlert(run: (a: Alert) => void) {
  useEffect(() => { arrivals.add(run); return () => { arrivals.delete(run) } }, [run])
}
