// A kind of thing said on its own ("chips", "sabun") names no product. It is never guessed:
//   1. the shop's own item with exactly that name (handled by the caller: the word is then not a "kind" here)
//   2. the shop's clear usual of that kind (USUAL of its bills, at least MIN_BILLS): put on the bill, change in one tap
//   3. otherwise ask "Kaunsa?": what this shop sells most, then what it stocks, then the common brands below
import { matchName, type MatchIndex } from './match'
import { norm } from '../lib/universe'

export const USUAL = 0.7
export const MIN_BILLS = 5

type Kind = { said: string[]; test: RegExp; common: string[] }
const KINDS: Kind[] = [
  { said: ['chips', 'chip', 'चिप्स'], test: /chips|chipps|\blay'?s\b|wafer|kurkure|mad angles/i, common: ["Lay's Chips", 'Kurkure', 'Balaji Wafers', 'Bingo Mad Angles', 'Uncle Chipps', 'Too Yumm'] },
  { said: ['biscuit', 'biscuits', 'biskut', 'बिस्कुट', 'बिस्किट'], test: /biscuit|cookie|parle-?g\b|good day|marie|monaco|bourbon|krackjack/i, common: ['Parle-G Biscuit', 'Britannia Good Day', 'Britannia Marie Gold', 'Parle Monaco', 'Parle Hide & Seek', 'Sunfeast Dark Fantasy'] },
  { said: ['namkeen', 'नमकीन'], test: /namkeen|bhujia|mixture|sev\b/i, common: ["Haldiram's Aloo Bhujia", "Haldiram's Bhujia", 'Namkeen mixture', 'Bikaji Bhujia', 'Gopal Namkeen', 'Bikano Namkeen'] },
  { said: ['soap', 'sabun', 'साबुन', 'nahane ka sabun'], test: /\bsoap\b(?!.*(dish|wash powder))|beauty bar|bathing bar/i, common: ['Lifebuoy soap', 'Lux soap', 'Santoor soap', 'Dettol soap', 'Rin bar', 'Vim bar'] },
  { said: ['shampoo', 'shampu', 'शैम्पू', 'शैंपू'], test: /shampoo/i, common: ['Clinic Plus Shampoo', 'Sunsilk sachet', 'Head & Shoulders', 'Dove shampoo'] },
  { said: ['noodles', 'noodle', 'नूडल्स'], test: /noodle|yippee/i, common: ['Maggi Noodles', 'Sunfeast Yippee', 'Top Ramen', "Ching's Hakka Noodles"] },
  { said: ['toothpaste', 'tooth paste', 'टूथपेस्ट'], test: /toothpaste|colgate|pepsodent|closeup|red paste/i, common: ['Colgate Toothpaste', 'Pepsodent', 'Closeup', 'Dabur Red Paste', 'Sensodyne toothpaste'] },
  { said: ['cold drink', 'colddrink', 'thanda', 'कोल्ड ड्रिंक', 'ठंडा'], test: /coca-?cola|pepsi|sprite|fanta|thums|maaza|frooti|7up|limca|mountain dew|soda/i, common: ['Thums Up', 'Coca-Cola', 'Sprite', 'Pepsi', 'Maaza', 'Frooti'] },
  { said: ['chai', 'chai patti', 'chaipatti', 'चाय', 'चाय पत्ती'], test: /\btea\b|chai(?! masala)/i, common: ['Tata Tea Premium', 'Red Label Tea', 'Wagh Bakri Tea', 'Taj Mahal Tea'] },
  { said: ['tel', 'oil', 'tael', 'तेल', 'khane ka tel'], test: /(soya|soyabean|mustard|sunflower|groundnut|refined|cottonseed|rice bran|palm).*oil|sarson|kachi ghani/i, common: ['Fortune Soyabean Oil', 'Mustard Oil', 'Groundnut Oil', 'Fortune Sunflower Oil', 'Dhara Mustard Oil'] },
  { said: ['washing powder', 'detergent', 'kapde ka powder', 'वाशिंग पाउडर'], test: /detergent|washing powder|surf excel|\btide\b|ariel|ghadi|nirma powder/i, common: ['Surf Excel Detergent', 'Wheel Detergent', 'Ghadi detergent', 'Tide Detergent', 'Ariel Detergent', 'Nirma powder'] },
]
const BY_WORD = new Map(KINDS.flatMap((k) => k.said.map((s) => [norm(s), k] as const)))
// words that only say how it comes: "chips ka packet", "ek sabun wala"
const FILLER = /\b(ka|ki|ke|wala|wali|wale|packet|pkt|paket)\b|पैकेट|वाला|वाली/gi

export const kindOf = (said: string): Kind | null => BY_WORD.get(norm(said.replace(FILLER, ' '))) ?? null

type M = { id: string; hinglish: string; en: string; family?: string; shop?: { name?: string; stock?: number | null } | null }

/** The choices for a kind word, in the order they are offered, and the shop's usual one if it has a clear one. */
export function kindChoices<T extends M>(kind: Kind, shop: { index: MatchIndex; byMatchId: Map<string, T>; top?: Map<string, number> }): { list: T[]; usual: T | null } {
  // the common ones first join the list the phone searches (the big item list is brought in only as asked for)
  const common = kind.common.map((name) => shop.byMatchId.get(matchName(name, shop.index, 1)[0]?.id ?? '')).filter(Boolean) as T[]
  const fits = (m: T) => kind.test.test(`${m.shop?.name ?? ''} ${m.en} ${m.hinglish}`)
  const sold = [...(shop.top ?? [])].map(([id, n]) => ({ m: shop.byMatchId.get(id), n })).filter((x): x is { m: T; n: number } => !!x.m && fits(x.m)).sort((a, b) => b.n - a.n)
  const stocked: T[] = []
  for (const m of shop.byMatchId.values()) if (m.shop && fits(m)) stocked.push(m)
  const seen = new Set<string>(), list: T[] = []
  for (const m of [...sold.map((x) => x.m), ...stocked, ...common]) { const k = m.family ?? m.id; if (!seen.has(k)) { seen.add(k); list.push(m) } }
  const total = sold.reduce((s, x) => s + x.n, 0)
  const usual = total >= MIN_BILLS && sold[0].n / total >= USUAL ? sold[0].m : null
  return { list: list.slice(0, 12), usual }
}

/** the shop has its own item called exactly this ("Chips" loose from a local maker): that is meant, nothing to ask */
export const ownByName = <T extends M>(said: string, shop: { byMatchId: Map<string, T> }): T | null => {
  const k = norm(said)
  for (const m of shop.byMatchId.values()) if (m.shop?.name && norm(m.shop.name) === k) return m
  return null
}
