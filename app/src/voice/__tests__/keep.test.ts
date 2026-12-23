import { beforeEach, describe, expect, it, vi } from 'vitest'
import { customItem, distinctItems, draftTotal, keepDraft, keptDraft, openKept, type Draft, type Line } from '../draft'
import type { Shop, ShopMatchable } from '../../lib/shop'
import { nameHit } from '../../lib/find'

const m = (id: string, name: string, more: Partial<ShopMatchable> = {}) => ({ id, hinglish: name, hi: name, en: name, brand: null, unit: 'pc', loose: false, aliases: [], ...more }) as unknown as ShopMatchable
const sugar = m('sugar', 'Cheeni'), shop = (own: ShopMatchable[]) => ({ items: [], customers: [], flavour: {}, top: new Map(), byMatchId: new Map(own.map((x) => [x.id, x])) }) as unknown as Shop
const names = (l: ShopMatchable[]) => l.map((x) => x.id)

describe('choices are never the same or nearly the same', () => {
  it('one thing listed twice becomes one, the shop\'s own row', () => {
    const mine = m('shop:1', 'Chini', { shop: { id: '1' } } as Partial<ShopMatchable>)
    expect(names(distinctItems([sugar, mine]))).toEqual(['shop:1'])
  })
  it('sizes stay apart in a list, but are one choice in the quick question', () => {
    const l = [m('a', 'Tata Salt 1 kg'), m('b', 'Tata Salt 500 g'), m('c', 'Toor Dal')]
    expect(names(distinctItems(l))).toEqual(['a', 'b', 'c'])
    expect(names(distinctItems(l, true))).toEqual(['a', 'c'])
  })
  it('flavours of one product are one choice in the quick question', () => expect(names(distinctItems([m('a', 'Lays Masala', { family: 'lays' }), m('b', 'Lays Tomato', { family: 'lays' }), m('c', 'Kurkure')], true))).toEqual(['a', 'c']))
})

describe('a bill in progress is kept', () => {
  const store = new Map<string, string>()
  beforeEach(() => { store.clear(); vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) }) })
  const line = (match: ShopMatchable, o: Partial<Line> = {}): Line => ({ key: 'l1', said: 'cheeni', match, candidates: [match], sure: true, qty: 2, price: 46, priceSure: true, ...o })
  const draft = (lines: Line[], o: Partial<Draft> = {}): Draft => ({ intent: 'bill', heard: 'x', customerName: null, customer: null, customerSure: true, customerOthers: [], lines, amount: null, pay: null, ...o })
  it('comes back the same, with its key and discount', () => {
    const s = shop([sugar]); keepDraft('bill', draft([line(sugar)], { disc: 5 }), 'key-1')
    const k = keptDraft('bill')!, d = openKept(k, s)
    expect([k.key, d.disc, d.lines[0].match?.id, d.lines[0].qty, draftTotal(d)]).toEqual(['key-1', 5, 'sugar', 2, 92])
  })
  it('an item typed by the owner comes back too', () => {
    keepDraft('bill', draft([line(customItem('Diya  batti', 'pc', shop([])))]), 'k')
    expect(openKept(keptDraft('bill')!, shop([])).lines[0].match?.hinglish).toBe('Diya batti')
  })
  it('an item that is gone from the shop asks again instead of guessing', () => { keepDraft('bill', draft([line(sugar)]), 'k'); expect(openKept(keptDraft('bill')!, shop([])).lines[0]).toMatchObject({ match: null, sure: false }) })
  it('cleared when empty, for online orders, and after 12 hours', () => {
    keepDraft('bill', draft([line(sugar)]), 'k', 0); expect(keptDraft('bill', 13 * 3600e3)).toBeNull()
    keepDraft('bill', draft([line(sugar)]), 'k'); keepDraft('bill', draft([]), 'k'); expect(keptDraft('bill')).toBeNull()
    keepDraft('bill', draft([line(sugar)], { orderId: 'o' }), 'k'); expect(keptDraft('bill')).toBeNull()
  })
})

it('names are found in any script or spelling; two letters only from the start of a word', () => {
  expect(nameHit('Cheeni (Sugar)', 'चीनी')).toBe(true); expect(nameHit('Cheeni (Sugar)', 'ch')).toBe(true); expect(nameHit('Fortune Oil', 'il')).toBe(false)
})
