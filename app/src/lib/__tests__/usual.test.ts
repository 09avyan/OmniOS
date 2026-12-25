import { expect, it } from 'vitest'
import { sumOf, usualRows, type Usual } from '../usual'
import type { Item } from '../cust'

const item = (id: string, price: number, in_stock = true): Item => ({ id, name: id, name_hi: null, catalog_id: null, unit: 'pc', price, in_stock })
const row = (item_id: string, times: number, qty = 1, paid = 10) => ({ item_id, times, qty, paid, last_at: '2026-12-20', name: item_id, name_hi: null, catalog_id: null, unit: 'pc' })
const by = (...l: Item[]) => new Map(l.map((i) => [i.id, i]))
it('usual items: half of the orders or more are ticked; sold out and no longer sold are not, and come last', () => {
  const u: Usual = { orders: 4, last_at: null, items: [row('out', 4), row('atta', 4, 2), row('gone', 3), row('tel', 2), row('once', 1)] }
  const r = usualRows(u, by(item('atta', 12), item('tel', 10), item('once', 10), item('out', 10, false)))
  expect(r.map((x) => [x.item_id, x.state, x.usual])).toEqual([['atta', 'have', true], ['tel', 'have', true], ['once', 'have', false], ['out', 'out', false], ['gone', 'gone', false]])
  expect(r[0].was).toBe(10) // it costs 12 now
  expect(r[1].was).toBeUndefined()
  expect(sumOf(r.filter((x) => x.usual))).toBe(34) // 2 x 12 + 10, at the price of today
})
it('after one or two orders everything there is ticked', () => {
  for (const orders of [1, 2]) expect(usualRows({ orders, last_at: null, items: [row('a', 1)] }, by(item('a', 5)))[0].usual).toBe(true)
})
