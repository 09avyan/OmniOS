import { phonKey } from '../voice/normalize'

const SIZE = /(\d+(?:[.,]\d+)?)\s?(kg|kilo|gms?|gm|g|ml|ltr|litre|liter|l|pcs?|n|pack|किलो|ग्राम|लीटर|मिली)(?![a-z\d\u0900-\u097f])\.?/i
/** "Aashirvaad Atta 5 kg" → ["Aashirvaad Atta", "5 kg"] */
export function splitSize(name: string): [string, string] {
  const m = SIZE.exec(name)
  if (!m) return [name.trim(), '']
  return [(name.slice(0, m.index) + name.slice(m.index + m[0].length)).replace(/\(([^)]*)\)?/, (_, x: string) => (x.trim() ? `(${x.trim()})` : '')).replace(/[\s(,-]+$/g, '').replace(/\s{2,}/g, ' ').trim(), m[0].trim()]
}
/** the size as one number (grams or ml), so packs sort small to large */
export function sizeNum(size: string): number {
  const m = SIZE.exec(size)
  return m ? Number(m[1].replace(',', '.')) * (/^(kg|kilo|l|ltr|lit|किलो|लीटर)/i.test(m[2]) ? 1000 : 1) : 0
}
/** A to Z, and packs of the same thing small to large: 500 g, 1 kg, 5 kg, 10 kg */
export function byName(a: string, b: string, lang = 'en'): number {
  const [x, xs] = splitSize(a), [y, ys] = splitSize(b)
  return x.localeCompare(y, lang, { numeric: true }) || sizeNum(xs) - sizeNum(ys)
}
type I = { id: string; name: string; in_stock: boolean; price: number }
/** the same product in its other packs, itself included, small to large; [] when there is only one */
export function packsOf<T extends I>(i: T, all: T[]): T[] {
  const [b, s] = splitSize(i.name), k = phonKey(b)
  if (!s || !k) return []
  const l = all.filter((x) => { const [xb, xs] = splitSize(x.name); return xs && phonKey(xb) === k })
  return l.length > 1 ? l.sort((a, c) => sizeNum(splitSize(a.name)[1]) - sizeNum(splitSize(c.name)[1])) : []
}
/** what else would do: in stock, same aisle, the most alike first (`kind` = the drawing it gets: soap with soap, tea with tea) */
export function alike<T extends I>(i: T, all: T[], aisle: (x: T) => string, kind: (x: T) => string, max = 8): T[] {
  const w = new Set(splitSize(i.name)[0].toLowerCase().split(/\s+/)), c = aisle(i), k = kind(i), packs = new Set(packsOf(i, all).map((x) => x.id))
  return all.filter((x) => x.id !== i.id && x.in_stock && !packs.has(x.id) && aisle(x) === c)
    .map((x) => ({ x, n: (kind(x) === k ? 3 : 0) + splitSize(x.name)[0].toLowerCase().split(/\s+/).filter((y) => w.has(y)).length }))
    .sort((a, b) => b.n - a.n).slice(0, max).map(({ x }) => x)
}
