import { phonKey } from '../voice/normalize'
import { splitSize } from './aisle'

// Search on the customer's own phone: any spelling, Hindi / Hinglish / English, small typing mistakes, sizes ("atta 5kg").
type Doc<T> = { item: T; words: string[]; size: string }
export type Found<T> = { items: T[]; /** nothing fitted as typed: these are the closest */ close: boolean }

const split = (s: string) => s.toLowerCase().split(/[^a-z0-9\p{Script=Devanagari}]+/u).filter(Boolean)
const keyOf = (w: string) => (/\d/.test(w) ? w : phonKey(w))
const sizeKey = (s: string) => s.toLowerCase().replace(/\s|\./g, '').replace(/(\d)(gms?|gm|ग्राम)$/, '$1g').replace(/(\d)(kilo|kgs|किलो)$/, '$1kg').replace(/(\d)(ltr|litre|liter|lit|लीटर)$/, '$1l').replace(/मिली$/, 'ml')

export function buildFind<T>(items: T[], names: (i: T) => (string | null | undefined)[]): Doc<T>[] {
  return items.map((item) => {
    const all = names(item).filter((x): x is string => !!x)
    const words = new Set(all.flatMap((n) => split(splitSize(n)[0]).map(keyOf)).filter(Boolean))
    for (const n of all) { const k = phonKey(splitSize(n)[0]); if (k.length > 2) words.add(k) } // "goodday" finds "Good Day"
    return { item, words: [...words], size: sizeKey(splitSize(all[0] ?? '')[1]) }
  })
}

/** letters to change, add, drop or swap to get from a to b; gives up past `max` */
function far(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let p2: number[] = [], p = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const r = [i]
    for (let j = 1; j <= b.length; j++) {
      r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p2[j - 2] + 1)
    }
    if (Math.min(...r) > max) return max + 1
    p2 = p; p = r
  }
  return p[b.length]
}
/** how well one typed word fits an item: 4 the word, 3 its start, 2 inside it, 1 a typing mistake, 0 no */
function fit(q: string, words: string[]): number {
  let best = 0
  for (const w of words) {
    if (w === q) return 4
    if (best < 3 && w.startsWith(q)) best = 3
    else if (best < 2 && q.length > 2 && w.includes(q)) best = 2
    else if (best < 1 && q.length > 3 && w.length > 2) {
      const max = q.length > 6 ? 2 : 1
      if (far(q, w, max) <= max || (w.length > q.length && far(q, w.slice(0, q.length), 1) <= 1)) best = 1
    }
  }
  return best
}

export function find<T>(docs: Doc<T>[], typed: string, rank: (i: T) => number = () => 0): Found<T> {
  const [name, size] = splitSize(typed), want = sizeKey(size)
  const qs = split(name).map((w) => keyOf(w) || w).filter(Boolean)
  if (!qs.length && !want) return { items: [], close: false }
  const joined = qs.length > 1 ? qs.join('') : ''
  const all: { item: T; n: number; hit: number; real: boolean; sure: boolean }[] = []
  for (const d of docs) {
    let fits = qs.map((q) => fit(q, d.words))
    if (joined && fits.some((x) => x < 2) && fit(joined, d.words) > 1) fits = qs.map(() => 3) // "maggi" typed as "mag gi"
    const hit = fits.filter(Boolean).length
    if (qs.length ? !hit : d.size !== want) continue
    all.push({ item: d.item, hit, real: fits.some((x) => x > 1), sure: fits.every((x) => x > 1), n: fits.reduce((a: number, b) => a + b, 0) / (qs.length || 1) + (want && d.size === want ? 1.5 : 0) + rank(d.item) })
  }
  const top = Math.max(0, ...all.map((x) => x.hit))
  const best = all.filter((x) => x.hit === top), sure = best.filter((x) => x.sure)
  const close = qs.length > 0 && (top < qs.length || !sure.length)
  // one word of two is really there: leave out what only looks like the other one
  const near = best.some((x) => x.real) ? best.filter((x) => x.real) : best
  return { items: (close ? near : sure).sort((a, b) => b.n - a.n).map((x) => x.item), close }
}
