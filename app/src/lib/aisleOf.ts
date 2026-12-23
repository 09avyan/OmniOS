import { NAMES, WORDS } from './aisleWords.ts'

/** the words of a name, and each pair of neighbours ("face wash"), without sizes and signs */
export function wordsOf(name: string): Set<string> {
  const w = name.toLowerCase().replace(/['’.]/g, '').split(/[^a-z]+/).filter((x) => x.length > 1)
  return new Set([...w, ...w.slice(1).map((x, i) => w[i] + ' ' + x)])
}
const read = (text: string) => new Map(text.split('\n').flatMap((l) => { const [aisle, ...words] = l.split(','); return words.map((w): [string, string] => [w, aisle]) }).map(([w, aisle], n): [string, { aisle: string; n: number }] => [w, { aisle, n }]))
let names: ReturnType<typeof read> | undefined, words: ReturnType<typeof read> | undefined
/** the aisle a name belongs to, learned from the item list (scripts/build-aisles.mjs); undefined when no word says so */
export function aisleOf(name: string): string | undefined {
  names ??= read(NAMES); words ??= read(WORDS)
  const w = [...wordsOf(name)], whole = names.get(w.filter((x) => !x.includes(' ')).join(' '))
  if (whole) return whole.aisle
  let best: { aisle: string; n: number } | undefined
  for (const x of w) { const r = words.get(x); if (r && (!best || r.n < best.n)) best = r }
  return best?.aisle
}
