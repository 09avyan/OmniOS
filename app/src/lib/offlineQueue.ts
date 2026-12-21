import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// Bills and udhaar payments made while the net is down wait here (this phone's localStorage), in the order they were made,
// and go to the server later (save_bill / pay_udhaar, migration 0039). Each carries a client_key, so a retry can never save
// anything twice, and made_at, so it lands on the day it really happened.
// A customer added offline has no server id yet: later entries name them 'tmp:<key of the bill that adds them>', and the real
// id is filled in once that bill is through (TMP_MAP).
const KEY = 'omni-bill-queue'
const TMP_MAP = 'omni-tmp-ids'
export type QKind = 'bill' | 'pay'
export type Queued = { key: string; kind?: QKind; payload: Record<string, unknown>; at: number; err?: string }

const read = (): Queued[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] } }
const write = (q: Queued[]) => { try { localStorage.setItem(KEY, JSON.stringify(q)) } catch { /* storage full or blocked: nothing more we can do */ } window.dispatchEvent(new Event('omni-queue')) }
const tmpMap = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem(TMP_MAP) ?? '{}') } catch { return {} } }

export const newClientKey = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`)
export const queued = read
export const queuedCount = () => read().length
export const isTmp = (id: string | null | undefined) => !!id && id.startsWith('tmp:')

function enqueue(kind: QKind, payload: Record<string, unknown> & { client_key: string }) {
  const q = read()
  if (!q.some((x) => x.key === payload.client_key)) q.push({ key: payload.client_key, kind, payload: { ...payload, made_at: new Date().toISOString() }, at: Date.now() })
  write(q)
}
export const enqueueBill = (payload: Record<string, unknown> & { client_key: string }) => enqueue('bill', payload)
export const enqueuePay = (payload: { customer_id: string; amount: number; client_key: string }) => enqueue('pay', payload)

/** true when a failed call looks like "no internet" rather than a server refusal */
export const isOffline = (e: { message?: string } | null | undefined) =>
  !!e && (typeof navigator !== 'undefined' && navigator.onLine === false || /failed to fetch|networkerror|network request|load failed|fetch/i.test(e.message ?? ''))

/** Bill total as the server will work it out (lines rounded, minus discount). */
export const billTotal = (p: Record<string, unknown>) =>
  Math.max(0, ((p.lines as { qty: number; price: number }[]) ?? []).reduce((s, l) => s + Math.round(Number(l.qty) * Number(l.price)), 0) - Number(p.discount ?? 0))

/** What the waiting entries change on screen until they are through: udhaar per customer, stock per item, customers added offline. */
export function pendingEffects(q: Queued[] = read()) {
  const balance = new Map<string, number>(), stock = new Map<string, number>()
  const added: { id: string; name: string; tag: string | null; phone: string | null; balance: number }[] = []
  const add = (m: Map<string, number>, k: string, v: number) => m.set(k, (m.get(k) ?? 0) + v)
  for (const x of q) {
    const p = x.payload
    if ((x.kind ?? 'bill') === 'bill') {
      for (const l of (p.lines as { item_id?: string | null; qty: number }[]) ?? []) if (l.item_id) add(stock, l.item_id, -Number(l.qty))
      let cid = p.customer_id as string | null
      if (!cid && p.new_customer && p.customer) { cid = 'tmp:' + x.key; added.push({ id: cid, name: String(p.customer), tag: (p.tag as string) ?? null, phone: (p.phone as string) ?? null, balance: 0 }) }
      if (cid && p.pay === 'udhaar') add(balance, cid, billTotal(p))
    } else add(balance, p.customer_id as string, -Number(p.amount))
  }
  for (const c of added) c.balance = balance.get(c.id) ?? 0
  return { balance, stock, added }
}

let flushing = false
/** Send every waiting entry once, oldest first. No internet: stop and try later. A server "no" is kept (marked) and skipped. */
export async function flushQueue(): Promise<number> {
  if (flushing) return 0
  flushing = true
  let saved = 0
  try {
    for (const item of read()) {
      if (item.err) continue
      const ids = tmpMap()
      const p = { ...item.payload }
      const cid = p.customer_id as string | null
      if (isTmp(cid)) { if (!ids[cid!]) { mark(item.key, 'tmp'); continue } p.customer_id = ids[cid!]; p.new_customer = false }
      const { data, error } = item.kind === 'pay' ? await supabase.rpc('pay_udhaar', { p }) : await supabase.rpc('save_bill', { p })
      if (error) { if (isOffline(error) || /jwt|auth|401|no_store/i.test(error.message ?? '')) break; mark(item.key, error.message || 'error'); continue }
      // a customer this bill added: later entries naming them get the real id
      if (item.kind !== 'pay' && p.new_customer && (data as { customer_id?: string })?.customer_id) {
        try { localStorage.setItem(TMP_MAP, JSON.stringify({ ...tmpMap(), ['tmp:' + item.key]: (data as { customer_id: string }).customer_id })) } catch { /* ignore */ }
      }
      write(read().filter((x) => x.key !== item.key))
      saved++
    }
    if (!read().length) try { localStorage.removeItem(TMP_MAP) } catch { /* ignore */ }
  } finally { flushing = false }
  if (saved) {
    void import('./shop').then((m) => m.invalidateShop()) // the item code loads only when billing does
    void import('./swr').then((m) => m.markDirty())
    window.dispatchEvent(new Event('omni-synced'))
  }
  return saved
}
const mark = (key: string, err: string) => write(read().map((x) => (x.key === key ? { ...x, err } : x)))
/** Entries the server refused (shown on the banner): try them all again once. */
export function retryStuck() { write(read().map(({ err: _e, ...x }) => x)); return flushQueue() } // eslint-disable-line @typescript-eslint/no-unused-vars

/** Waiting entries; retries when the app opens and when the net comes back. */
export function useQueued() {
  const [q, setQ] = useState(read)
  useEffect(() => {
    const sync = () => setQ(read())
    window.addEventListener('omni-queue', sync)
    return () => window.removeEventListener('omni-queue', sync)
  }, [])
  return q
}

/** Net up or down, as the phone reports it (a failed save also counts, via isOffline at the call). */
export function useOnline() {
  const [on, setOn] = useState(typeof navigator === 'undefined' || navigator.onLine !== false)
  useEffect(() => {
    const up = () => setOn(true), down = () => setOn(false)
    window.addEventListener('online', up); window.addEventListener('offline', down)
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down) }
  }, [])
  return on
}

/** Call once at start-up: retry when the app opens (after sign-in is restored), whenever the net returns, and every 2 minutes while anything waits. */
export function startQueueSync() {
  const go = () => { if (read().some((x) => !x.err)) flushQueue() }
  window.addEventListener('online', go)
  setTimeout(go, 3000)
  setInterval(go, 120_000)
}
