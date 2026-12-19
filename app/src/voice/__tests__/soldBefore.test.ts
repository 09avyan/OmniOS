import { describe, expect, it } from 'vitest'
import { soldBefore } from '../draft'
import type { ShopMatchable } from '../../lib/shop'

const m = (id: string, family?: string) => ({ id, family, hinglish: id, hi: id, en: id, brand: null, unit: 'pc', loose: false, aliases: [] }) as unknown as ShopMatchable
const shop = (top: [string, number][]) => ({ flavour: {}, top: new Map(top) })

describe('soldBefore: skip "Yahi wali?" only when the shop\'s own sales settle it', () => {
  it('never sold: ask', () => expect(soldBefore(m('a'), [m('a'), m('b')], shop([]))).toBe(false))
  it('sold, the other guess never sold: no question', () => expect(soldBefore(m('a'), [m('a'), m('b')], shop([['a', 5]]))).toBe(true))
  it('sold, only guess: no question', () => expect(soldBefore(m('a'), [m('a')], shop([['a', 1]]))).toBe(true))
  it('both sell about as often: ask', () => expect(soldBefore(m('a'), [m('a'), m('b')], shop([['a', 5], ['b', 3]]))).toBe(false))
  it('the other sells 3x less: no question', () => expect(soldBefore(m('a'), [m('a'), m('b')], shop([['a', 9], ['b', 3]]))).toBe(true))
  it('same family (flavours) does not count against it', () => expect(soldBefore(m('a', 'f'), [m('a', 'f'), m('b', 'f')], shop([['a', 2], ['b', 2]]))).toBe(true))
})
