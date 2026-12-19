import { beforeAll, describe, expect, it } from 'vitest'
import { acceptSarvam, rulesSure } from '../route'
import { fullShop } from './fullIndex'
import type { Shop } from '../../lib/shop'

let shop: Shop
beforeAll(async () => { shop = { ...(await fullShop()), top: new Map(), uniReady: Promise.resolve() } as unknown as Shop })

describe('routing: pay Sarvam only when the free rules are unsure', () => {
  it('a clear order needs no Sarvam', () => expect(rulesSure('do kilo cheeni', shop)).toBe(true))
  it('mumbled words do', () => expect(rulesSure('vo wala de do na', shop)).toBe(false))
  it('nothing heard does', () => expect(rulesSure('', shop)).toBe(false))
  it('an item without a quantity does', () => expect(rulesSure('cheeni', shop)).toBe(false))
})

describe('acceptSarvam: noise must not become an item', () => {
  it('phone heard words: take Sarvam', () => expect(acceptSarvam('do kilo cheeni', false, 3)).toBe(true))
  it('phone heard nothing, one hint word from a beep: reject', () => expect(acceptSarvam('Parle-G.', true, 1)).toBe(false))
  it('phone heard nothing, short clip: reject', () => expect(acceptSarvam('ek maggi', true, 1.2)).toBe(false))
  it('phone heard nothing, real words: take', () => expect(acceptSarvam('ek maggi do doodh', true, 3.5)).toBe(true))
  it('empty answer: reject', () => expect(acceptSarvam('  ', false, 3)).toBe(false))
})
