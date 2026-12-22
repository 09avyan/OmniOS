import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { swr } from '../lib/swr'
import { isLow, loadShop, type Shop } from '../lib/shop'
import { istDay, type DayPt } from '../screens/v2/homeLogic'

export type Row = { id: string; total: number; pay: 'cash' | 'upi' | 'udhaar'; created_at: string; customers: { name: string } | null; bill_lines: { name: string }[] }
export type HD = {
  sum: Record<string, number>; rows: Row[]
  week: DayPt[] | null
  owing?: number // how many customers owe
  best?: { name: string; unit: string; qty: number; amount: number }[] // most sold in 7 days
  sups?: number // how many suppliers are owed
  dena?: number // owed to all suppliers; missing if that lookup failed
  brief: {  udhaar_total?: number; yday: { sales: number }; collect: { id: string; name: string; tag: string | null; balance: number; days: number | null }[] }
}
const HIDE = 'omni-hide-money'

/** The numbers behind Home, and the eye that hides them. undefined = loading, null = did not load. */
export function useHome() {
  const [h, setH] = useState<HD | null | undefined>(undefined)
  const [low, setLow] = useState<Shop['items']>([]) // out or low, emptiest first
  const [hide, setHide] = useState(() => { try { return localStorage.getItem(HIDE) === '1' } catch { return false } })
  const load = useCallback(() => {
    const now = new Date(), day = istDay(now)
    swr<HD>(`v2:home2:${day}`, async () => {
      const [{ data, error }, sup, best] = await Promise.all([
        supabase.rpc('home_data', { p_from: istDay(now, -6), p_to: day }),
        supabase.from('supplier_balances').select('due').gt('due', 0),
        supabase.rpc('ask_top_items', { p_from: istDay(now, -6), p_to: day, p_limit: 3 }),
      ])
      if (error) throw error
      return { ...(data as HD), dena: sup.data?.reduce((a, x) => a + +x.due, 0), sups: sup.data?.length, best: (best.data ?? []) as HD['best'] }
    }, setH).catch(() => setH((v) => v ?? null))
  }, [])
  useEffect(load, [load])
  // the billing screen's own data, ready before the first tap; it also knows what is running low
  useEffect(() => { const id = setTimeout(() => { loadShop().then((s) => setLow(s.items.filter(isLow).sort((a, b) => a.stock - b.stock))).catch(() => {}) }, 300); return () => clearTimeout(id) }, [])
  const flip = () => { const v = !hide; setHide(v); try { localStorage.setItem(HIDE, v ? '1' : '0') } catch { /* private mode */ } }
  return { h, low, load, hide, flip }
}
