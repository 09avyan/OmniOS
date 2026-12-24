// Who reads what the owner said, cheapest first (decision: Sarvam credit is limited, Gemini runs on the free tier).
//   1. The phone's own recogniser + the app's rules: free, instant. Most bills stop here.
//   2. Sarvam speech-to-text: only when the rules are NOT sure of the phone's words (paid per second, ~0.8 s).
//   3. Gemini Flash-Lite (server `understand`): only when the rules are still unsure of the best words (free tier).
//   4. Sarvam 105B text: only when every Gemini model is busy or out of free calls (server side, ~2 paise).
import { parse } from './parse'
import { pickBest } from './pickBest'
import { hasSubstance } from './vad'
import type { Shop } from '../lib/shop'

const names = (s: Shop) => s.customers.map((c) => c.name)
const recent = (s: Shop) => new Set([...Object.keys(s.flavour), ...Object.values(s.flavour).flat()])

/** The phone's best reading, as the rules see it. */
export function bestReading(alts: string[], s: Shop): string {
  if (alts.length < 2) return alts[0] ?? ''
  return pickBest(alts, s.index, names(s), { recent: recent(s) })?.text ?? alts[0]
}

/** Do the rules fully understand these words? Then paying Sarvam to listen again adds nothing. */
export function rulesSure(text: string, s: Shop): boolean {
  if (!text.trim()) return false
  const p = parse(text, s.index, names(s))
  if (p.intent === 'bill' || p.intent === 'stock_in')
    return p.items.length > 0 && p.items.every((x) => x.qty != null && x.candidates.length > 0 && x.sure) && p.customerSure !== false
  return p.intent !== 'unknown' && !!p.sure
}

/**
 * Is this clip worth paying Sarvam for? Not when nobody really spoke (a cough, a horn), and not when the phone already heard plain small talk.
 * voicedMs null = this phone can't measure it: then the phone's words decide.
 */
export function worthPaying(alts: string[], voicedMs: number | null): boolean {
  if (voicedMs != null && voicedMs < 500) return false
  if (alts.length) return alts.some(hasSubstance)
  return voicedMs == null || voicedMs >= 900
}

/**
 * Use Sarvam's words? When the phone heard nothing, the clip may be only noise, and Sarvam's hint words can turn noise
 * into a brand name ("Parle-G" from a beep, seen in testing). So then: a clip of 1.5 s or more AND at least two words.
 */
export function acceptSarvam(text: string | null, phoneHeardNothing: boolean, secs: number): boolean {
  if (!text?.trim()) return false
  if (!phoneHeardNothing) return true
  return secs >= 1.5 && text.trim().split(/\s+/).length >= 2
}
