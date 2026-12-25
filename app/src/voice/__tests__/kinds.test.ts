import { beforeAll, describe, expect, it } from 'vitest'
import { fullShop } from './fullIndex'
import { kindChoices, kindOf } from '../kinds'
import { lineFrom, searchItems } from '../draft'
import { parse } from '../parse'
import type { Shop, ShopMatchable } from '../../lib/shop'

let base: Shop
beforeAll(async () => { base = { ...(await fullShop()), top: new Map(), uniReady: Promise.resolve() } as unknown as Shop }, 60000)
const line = (said: string, shop: Shop = base) => lineFrom(parse(said, shop.index, []).items[0], shop)

describe('a general word ("chips") is never guessed', () => {
  it('asks, with the common brands first', () => {
    const l = line('2 chips')
    expect(l.match).toBeNull(); expect(l.kind).toBe(true); expect(l.qty).toBe(2)
    expect(l.candidates[0].en).toContain("Lay's")
    expect(l.candidates.length).toBeGreaterThanOrEqual(4)
  })
  it('works for every kind: each has at least three choices', () => {
    for (const w of ['chips', 'biscuit', 'namkeen', 'sabun', 'shampoo', 'noodles', 'toothpaste', 'cold drink', 'chai', 'tel', 'washing powder'])
      expect(kindChoices(kindOf(w)!, base).list.length, w).toBeGreaterThanOrEqual(3)
  })
  it('a named brand is not a general word', () => {
    expect(kindOf('lays chips')).toBeNull(); expect(kindOf('lays')).toBeNull(); expect(kindOf('chips masala')).toBeNull()
    expect(kindOf('chips ka packet')).not.toBeNull()
  })
  it("the shop's clear usual goes straight on the bill; a mixed shop is still asked, its best seller first", () => {
    const [a, b] = kindChoices(kindOf('chips')!, base).list.slice(1, 3)
    const usual = line('chips', { ...base, top: new Map([[a.id, 9], [b.id, 1]]) })
    expect(usual.match?.family ?? usual.match?.id).toBe(a.family ?? a.id); expect(usual.sure).toBe(true)
    const mixed = line('chips', { ...base, top: new Map([[b.id, 6], [a.id, 5]]) })
    expect(mixed.match).toBeNull(); expect(mixed.candidates[0].id).toBe(b.id)
  })
  it("the shop's own item of that very name wins", () => {
    const own = { ...(base.byMatchId.values().next().value as ShopMatchable), id: 'shop:x', hinglish: 'Chips', en: 'Chips', shop: { id: 'x', name: 'Chips' } } as unknown as ShopMatchable
    const l = line('chips', { ...base, byMatchId: new Map([...base.byMatchId, [own.id, own]]) })
    expect(l.match?.id).toBe('shop:x')
  })
  it('typing the word lists the same choices', () => {
    expect(searchItems('chips', base).length).toBeGreaterThanOrEqual(4)
  })
})
