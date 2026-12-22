// Wholesale words: a dozen is 12; a sack or carton holds what this shop says it holds (asked once per item).
import { beforeAll, beforeEach, expect, it } from 'vitest'
import { parse } from '../parse'
import { caseSize, lineFrom, lineTotal, linesReady, mergeSaid, openCases, rememberCase, type Draft, type Line } from '../draft'
import { fullShop, type TestShop } from './fullIndex'
import type { Shop } from '../../lib/shop'

const mem = new Map<string, string>()
;(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) }
let shop: TestShop
beforeAll(async () => { shop = await fullShop() })
beforeEach(() => mem.clear())
const lines = (s: string) => parse(s, shop.index, ['Sharma ji']).items.map((p) => lineFrom(p, shop as unknown as Shop))
const open = (l: Line, size: number): Line => ({ ...l, ...openCases(l, size) })

it.each([
  ['3 darjan parle g', 36, null], ['teen dozen maggi', 36, null], ['तीन दर्जन मैगी', 36, null],
  ['1 darjan maggi 144 rupaye darjan', 12, 12], ['2 darjan maggi 288 rupaye', 24, 12],
])('%s', (s, qty, price) => {
  const [l, ...rest] = lines(s)
  expect(rest).toHaveLength(0); expect(l.qty).toBe(qty); if (price != null) expect(l.price).toBe(price)
})

it('asks what a sack holds before the bill can be saved, then works out the kilo rate', () => {
  const [l] = lines('2 bori cheeni 2100 rupaye bori')
  expect(l.match?.id).toMatch(/sugar/); expect(l.qty).toBeNull(); expect(l.cases).toMatchObject({ n: 2, word: 'bori' })
  expect(linesReady({ lines: [{ ...l, sure: true }] } as Draft)).toBe(false)
  const o = open(l, 50)
  expect(o).toMatchObject({ qty: 100, price: 42 }); expect(lineTotal(o)).toBe(4200)
})
it('a price for all of it, or per kilo, comes to the same line', () => {
  const [all] = lines('2 bori cheeni 4200 rupaye'), [kilo] = lines('2 bori cheeni 42 rupaye kilo')
  expect(open(all, 50)).toMatchObject({ qty: 100, price: 42 }); expect(open(kilo, 50)).toMatchObject({ qty: 100, price: 42 })
  expect(open({ ...all, price: 46 }, 50).price).toBe(42)   // the shop's own price agrees: 4200 was for both
  expect(open({ ...lines('2 bori cheeni 2100 rupaye')[0], price: 46 }, 50).price).toBe(42)   // ... and here 2100 was for one
})
it('the total said is the total billed, even when the rate has no exact paise', () => {
  expect(lineTotal(open(lines('10 bori cheeni 1000 rupaye bori')[0], 30))).toBe(10000)
  expect(lineTotal(lines('20 darjan maggi 100 rupaye darjan')[0])).toBe(2000)
})
it('remembers the answer for this item and this word only', () => {
  const [l] = lines('1 bori cheeni'); rememberCase(l.match!, 'bori', 50)
  expect(lines('3 bori cheeni')[0].qty).toBe(150); expect(lines('तीन बोरी चीनी')[0].qty).toBe(150)
  expect(caseSize(l.match, 'katta')).toBeNull(); expect(lines('1 katta cheeni')[0].qty).toBeNull()
})
it('the size said with it is taken as the answer', () => { expect(lines('2 bori cheeni 50 kilo')[0].qty).toBe(100); expect(lines('1 bori cheeni')[0].qty).toBe(50) })
it('stock coming in by the sack and carton', () => {
  const p = parse('maal aaya 5 bori cheeni, 2 peti maggi, 1 kilo namak', shop.index); expect(p.intent).toBe('stock_in')
  expect(p.items.map((i) => [i.qty, i.unit])).toEqual([[5, 'bori'], [2, 'peti'], [1, expect.anything()]])
})
it('a correction in sacks replaces the quantity, and asks again if it must', () => {
  const cur = lines('2 kilo cheeni'), out = mergeSaid(cur, parse('3 bori cheeni', shop.index).items, shop as unknown as Shop)
  expect(out).toHaveLength(1); expect(out[0]).toMatchObject({ key: cur[0].key, qty: null, cases: { n: 3, word: 'bori' } })
})
