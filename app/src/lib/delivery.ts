import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { Say } from './i18n'

// Home delivery by the shop's own staff (migration 0060). The server decides everything: who may switch it on, who may deliver what.
/** Hidden everywhere until delivery and the staff accounts are finished (owner, 25 Dec 2026). To open: true here, and the features and limits named in migration 0063. */
export const DELIVERY: boolean = false
export type DState = { ok: boolean; on: boolean; min: number; areas: string[]; later: boolean; active: boolean; plan: boolean; online: boolean; link: boolean; phone: boolean; staff: number; staff_max: number; ready: boolean; live: boolean }
export type Staff = { id: string; name: string; can: string[]; active: boolean; seen: string | null; out: number; cash: number; today: number }

let state: DState | null = null
let staff: Staff[] | null = null
const subs = new Set<() => void>()
const tell = () => subs.forEach((f) => f())
export const setDelivery = (s: DState) => { state = s; tell() }
export async function loadDelivery() {
  const [a, b] = await Promise.all([supabase.rpc('delivery_state'), supabase.rpc('staff_list')])
  if (a.error || b.error) return false
  state = a.data as DState; staff = ((b.data ?? []) as Staff[]).filter((x) => x.active && x.can.includes('deliver')).map((x) => ({ ...x, cash: Number(x.cash) })); tell()
  return true
}
/** The shop's delivery settings and staff, shared by the order pages and the delivery page. */
export function useDelivery(on = true) {
  const [, tick] = useState(0), [failed, setFailed] = useState(false)
  const load = () => { void loadDelivery().then((ok) => setFailed(!ok), () => setFailed(true)) }
  useEffect(() => { const f = () => tick((n) => n + 1); subs.add(f); return () => { subs.delete(f) } }, [])
  useEffect(() => { if (on) load() }, [on])
  return { state, staff, failed, load }
}

export const mapUrl = (place: (string | null | undefined)[]) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place.filter(Boolean).join(', '))
export const BACK = ['nohome', 'noanswer', 'address', 'refused'] as const
export const backWord = (r: string, L: Say) => r === 'noanswer' ? L('Phone nahi uthaya', 'फ़ोन नहीं उठाया', 'No answer on the phone') : r === 'address' ? L('Pata nahi mila', 'पता नहीं मिला', 'Address not found') : r === 'refused' ? L('Lene se mana kiya', 'लेने से मना किया', 'Did not take it') : L('Ghar par koi nahi tha', 'घर पर कोई नहीं था', 'Nobody was home')
