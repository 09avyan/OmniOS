import { tokenize } from '../voice/normalize'
import { buildIndex, type Matchable } from '../voice/match'
import { parseItems } from '../voice/parse'
import { qtyFor } from '../voice/draft'
import { sizeNum, splitSize } from './aisle'

// A whole shopping list, written or spoken ("2 kilo cheeni, maggi 3, doodh"), read against what this shop sells.
export type Read = { said: string; /** best first */ ids: string[]; qty: number; /** false: several quite different things fit, ask */ sure: boolean }

/** `near` = the search box's own answer, for a word the list reader does not know */
export function listReader(items: Matchable[], price: (id: string) => number, near: (said: string) => string[] = () => []) {
  const idx = buildIndex(items)
  return (text: string): Read[] => text.split(/[\n,;।]+/).filter((s) => s.trim()).flatMap((part) => {
    const got = parseItems(tokenize(part), idx)
    if (!got.length) return [{ said: part.trim(), ids: near(part).slice(0, 4), qty: 1, sure: false }]
    return got.map((p) => {
      let ids = p.candidates.filter((c) => c.score >= 0.6).map((c) => c.id)
      const known = ids.length > 0
      if (!known) ids = near(p.said)
      // "5 kg atta" of something sold in packets is one 5 kg packet, not five of them
      const grams = p.qty && p.unit && ['kg', 'g', 'l', 'ml'].includes(p.unit) ? p.qty * (p.unit === 'kg' || p.unit === 'l' ? 1000 : 1) : 0
      const packed = (id: string) => ['pc', 'pack'].includes(idx.byId.get(id)!.unit)
      if (grams) ids = [...ids.filter((id) => sizeNum(splitSize(idx.byId.get(id)!.hinglish)[1]) === grams), ...ids].filter((id, i, a) => a.indexOf(id) === i)
      const m = ids.length ? idx.byId.get(ids[0])! : null
      const q = m && !(grams && packed(m.id)) ? qtyFor(p, m, price(m.id)) : 1
      return { said: p.said, ids: ids.slice(0, 4), qty: q && q > 0 && q <= 100 ? (m && packed(m.id) ? Math.max(1, Math.round(q)) : q) : 1, sure: ids.length < 2 || (known && (p.sure || grams > 0)) }
    })
  })
}
