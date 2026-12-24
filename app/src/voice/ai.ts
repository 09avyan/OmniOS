import { supabase } from '../lib/supabase'
import { isSure, matchName, type MatchIndex } from './match'
import type { Parsed } from './parse'
import { phonKey, type Unit } from './normalize'
import { hasSubstance } from './vad'

type AiOut = { intent: Parsed['intent'] | 'return'; customer: string | null; amount: number | null; items: { name: string; qty: number | null; unit: Unit | null; rupees: number | null }[] }

/** Only the customers whose name could be in these words: sending all 200 names with every sentence costs more than the sentence. */
export function likelyNames(text: string, names: string[], max = 25): string[] {
  const said = new Set(text.split(/\s+/).map((w) => phonKey(w).slice(0, 2)).filter((k) => k.length === 2))
  return names.filter((n) => n.split(/\s+/).some((w) => said.has(phonKey(w).slice(0, 2)))).slice(0, max)
}
const asked = new Map<string, unknown>() // the same sentence again (a retry, a second tap) is answered from here

/** Rules weren't sure: ask Gemini (server side) for structure, then match items locally. Null if unavailable. */
export async function askAi(text: string, idx: MatchIndex, customers: string[]): Promise<Parsed | null> {
  try {
    const key = text.toLowerCase().trim()
    const { data, error } = asked.has(key) ? { data: asked.get(key), error: null } : await Promise.race([supabase.functions.invoke('understand?forceFunctionRegion=ap-southeast-1', { body: { text: text.slice(0, 300), customers: likelyNames(text, customers) } }), new Promise<{ data: null; error: Error }>((r) => setTimeout(() => r({ data: null, error: new Error('slow') }), 3500))])
    if (error || !data || (data as { error?: string }).error) return null
    asked.set(key, data)
    const a = data as AiOut
    const items = (a.items ?? []).map((i) => {
      const said = i.name.toLowerCase().trim()
      const candidates = matchName(said, idx)
      return { said, qty: i.qty, unit: i.unit, rupees: i.rupees, candidates, sure: isSure(said, candidates, idx) }
    })
    const known = a.customer ? customers.find((c) => c.toLowerCase() === a.customer!.toLowerCase()) : undefined
    return {
      intent: a.intent === 'return' ? 'unknown' : a.intent, text, customer: known ?? a.customer, customerSure: !a.customer || !!known,
      items, amount: a.amount, sure: false,
    }
  } catch { return null }
}

/** Should we ask the AI (a slow network call)? Only when the rules found nothing at all; unsure rows are cheaper to fix with one tap. */
export const needsAi = (p: Parsed) =>
  p.items.length === 0 && !p.customer && p.text.trim().split(/\s+/).length >= 2 && hasSubstance(p.text) && (p.intent === 'unknown' || p.intent === 'bill')
