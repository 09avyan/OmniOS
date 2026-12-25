import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { readCache, swr } from '../../lib/swr'

type Today = { rates?: number; asked?: number; damage?: number; dead?: number; dead_rs?: number; closed?: boolean }
/** What needs a look today, per tool. Empty on the free plan. */
export function useToolsToday() {
  const [v, setV] = useState<Today>(() => readCache<Today>('pt:today') ?? {})
  useEffect(() => { swr<Today>('pt:today', async () => { const { data, error } = await supabase.rpc('tools_today'); if (error) throw error; return data as Today }, setV).catch(() => {}) }, [])
  return v
}
