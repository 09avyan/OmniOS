import { expect, it } from 'vitest'
import { before, daily, range, short, tell, top, total, versus, type Trend } from './measures'

const t = (o: Partial<Record<keyof Trend, Record<number, number>>>): Trend => { const l = (x: Record<number, number> = {}) => Array.from({ length: 60 }, (_, i) => x[i] ?? 0); return { bills: l(o.bills), sales: l(o.sales), orders: l(o.orders), paid: l(o.paid) } }
const all = [t({ bills: { 59: 3, 58: 2, 50: 4 }, sales: { 59: 900 } }), t({ bills: { 58: 1 }, paid: { 40: 149 } }), t({})]

it('adds up a stretch, and counts a shop once however many days it billed', () => {
  expect(range(7, null)).toEqual([53, 59])
  expect(total(all, 'bills', range(7, null))).toBe(6)
  expect(total(all, 'shops', range(7, null))).toBe(2)
  expect(total(all, 'shops', range(1, null))).toBe(1)
  expect(total(all, 'paid', range(30, null))).toBe(149)
  expect(daily(all, 'bills').slice(-2)).toEqual([3, 3])
})
it('compares with the same number of days just before', () => {
  expect(before(range(7, null))).toEqual([46, 52])
  expect(before(range(30, null))).toEqual([0, 29])
  expect(before(range(7, 30))).toEqual([29, 29])
  expect(versus('bills', 6, 4, 7, null)).toBe('Up from 4')
  expect(versus('sales', 900, 1200, 30, null)).toBe('Down from ₹1,200')
  expect(versus('bills', 3, 3, 1, null)).toBe('3 yesterday')
  expect(versus('orders', 0, 0, 7, null)).toBe('None in the 7 days before')
  expect(versus('orders', 2, 0, 7, 41)).toBe('None the day before')
})
it('says a day in words', () => {
  expect(tell(all, 'bills', 58)).toBe('3 bills from 2 shops')
  expect(tell(all, 'paid', 40)).toBe('₹149 from 1 shop')
  expect(tell(all, 'orders', 59)).toBe('no online orders')
})
it('keeps numbers short in the register and the chart scale round', () => {
  expect([0, 950, 1200, 9960, 24400, 99600, 140000].map(short)).toEqual(['', '950', '1.2k', '10k', '24k', '1L', '1.4L'])
  expect([0, 1, 3, 9, 10, 31, 58, 101, 12400].map(top)).toEqual([2, 2, 4, 10, 10, 40, 60, 200, 20000])
})
