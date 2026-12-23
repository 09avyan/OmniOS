// Learns which words put an item in which aisle, from the item list, and writes src/lib/aisleWords.ts.
// Run by hand after changing the item list: node scripts/build-aisles.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { wordsOf } from '../src/lib/aisleOf.ts'
const AISLE = { staples: 'atta-rice-dal', dal: 'atta-rice-dal', snacks: 'snacks-biscuits', biscuits: 'snacks-biscuits', dairy: 'dairy-bread', bakery: 'dairy-bread', drinks: 'beverages', veg: 'fruit-veg', fruit: 'fruit-veg', 'ready-food': 'noodles-pasta', noodles: 'noodles-pasta', spreads: 'sauces', pickles: 'sauces' }
const FLAVOUR = new Set('masala milk dal cheese rice oil butter lemon mango orange chocolate onion tomato atta rajma peanut honey water guava litchi lychee beans corn strawberry pineapple apple coconut banana kiwi grape garlic ginger chilli peas mushroom amla mint pudina lime almond cashew kesar badam'.split(' ')) // often only the taste: decide on the other words first
const RULES = +(process.argv[2] ?? 3200)
const { items } = JSON.parse(readFileSync('../supabase/seed/universe.json', 'utf8'))
// the list grew outwards from the everyday things, so the first ones count for more
// the item list files sugar and salt under staples and camphor under household; a shopper looks elsewhere
const aisle = (i) => (i.category === 'staples' && /\b(sugar|salt|jaggery|gud|mishri)\b/i.test(i.en) ? 'sugar-salt' : /\b(camphor|agarbatti|incense|dhoop)\b/i.test(i.en) ? 'pooja' : AISLE[i.category] ?? i.category)
const all = items.flatMap((i, n) => [...new Set([i.en, i.hinglish])].map((x) => ({ c: aisle(i), w: [...wordsOf(x)], by: n < 1500 ? 4 : 1 })))
const has = new Map(), votes = new Map() // word -> items, word -> aisle -> count
all.forEach((x, k) => x.w.forEach((w) => { (has.get(w) ?? has.set(w, []).get(w)).push(k); const v = votes.get(w) ?? votes.set(w, new Map()).get(w); v.set(x.c, (v.get(x.c) ?? 0) + x.by) }))
const left = all.map(() => true), rules = []
while (rules.length < RULES) {
  let best = null, gain = 1 // a word must settle well more items than it gets wrong
  for (const [w, v] of votes) {
    let sum = 0, top = 0, c = ''
    for (const [k, n] of v) { sum += n; if (n > top) { top = n; c = k } }
    const g = top - (FLAVOUR.has(w) ? 8 : 2) * (sum - top)
    if (g > gain || (g === gain && best && w < best[0])) { gain = g; best = [w, c] }
  }
  if (!best) break
  rules.push(best)
  for (const k of has.get(best[0])) if (left[k]) { left[k] = false; for (const w of all[k].w) { const v = votes.get(w); v.set(all[k].c, v.get(all[k].c) - all[k].by) } }
  votes.delete(best[0])
}
// first match wins, so neighbours with the same aisle share a line
const lines = []
for (const [w, c] of rules) { const l = lines.at(-1); if (l?.[0] === c) l.push(w); else lines.push([c, w]) }
// everyday names the words get wrong are listed whole
const guess = (n) => { const w = wordsOf(n); return rules.find(([x]) => w.has(x))?.[1] }
const whole = new Map()
items.slice(0, 1500).forEach((i) => { const c = aisle(i); for (const n of [i.en, i.hinglish]) if (guess(n) !== c) { const k = [...wordsOf(n)].filter((w) => !w.includes(' ')).join(' '); if (k && !whole.has(k)) whole.set(k, c) } })
const by = new Map(); for (const [n, c] of whole) by.set(c, [...(by.get(c) ?? []), n])
writeFileSync('src/lib/aisleWords.ts', `// Made by scripts/build-aisles.mjs from the item list; do not edit. Each line: aisle, then words; the first match wins.\n// NAMES are whole names, looked up first.\nexport const NAMES = \`${[...by].map(([c, l]) => [c, ...l].join(',')).join('\n')}\`\nexport const WORDS = \`${lines.map((l) => l.join(',')).join('\n')}\`\n`)
console.log(rules.length, 'words,', whole.size, 'whole names,', left.filter(Boolean).length, 'of', all.length, 'names not covered')
