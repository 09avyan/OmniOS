import { describe, expect, it } from 'vitest'
import type { Shop } from '../admin/core'
import { when } from './parts'
import { todo, type Feed } from './todo'

const now = Date.parse('2026-12-24T06:00:00Z') // 11:30 am in Indore
const shop = (id: string, last: string | null, o: Partial<Shop> = {}): Shop => ({ id, code: id, name: 'Shop ' + id, status: 'active', area: null, phone: '9826012345', created_at: '2026-10-01T00:00:00Z', last_active: last, bills_30d: 0, sales_30d: 0, udhaar_outstanding: 0, phones: 1, ...o })
const none: Feed = { shops: [], due: [], grace: [], asked: [], waiting: [], bags: [], bagAsks: [], visits: [] }

describe('todo', () => {
  it('chases a shop once, for money first, and puts a waiting customer on top', () => {
    const due = { store_id: 'A', name: 'Shop A', phone: null, plan: 'Pilot Plus', ends_on: '2026-12-20', price: 14900 }
    const j = todo({ ...none, shops: [shop('A', '2026-12-01T00:00:00Z'), shop('B', null), shop('C', '2026-12-24T05:00:00Z'), shop('D', '2026-12-10T00:00:00Z', { status: 'paused' })],
      grace: [due], waiting: [{ sid: 'C', shop: 'Shop C', at: '2026-12-24T05:10:00Z' }, { sid: 'C', shop: 'Shop C', at: '2026-12-24T05:00:00Z' }] }, now)
    expect(j.map((x) => [x.about, x.who])).toEqual([['Customer waiting', 'Shop C'], ['Payment late', 'Shop A'], ['Never started', 'Shop B']])
    expect(j[0].what).toBe('2 online orders not answered, the oldest from 1 hour ago')
    expect(j[1].what).toBe('₹149, plan ended 20 Dec')
  })
})
it('reminds of what was promised on a visit', () => {
  const [j] = todo({ ...none, visits: [{ id: 'v', store_id: null, shop_name: 'Gupta Kirana', phone: '9826012345', next_step: 'Show scanning', next_on: '2026-12-24' }] }, now)
  expect([j.about, j.who, j.what, j.phone]).toEqual(['You promised', 'Gupta Kirana', 'Show scanning, by 24 Dec', '9826012345'])
})
describe('when', () => {
  it('counts days by the calendar in Indore, not by 24 hours', () => {
    expect(when('2026-12-23T18:00:00Z', now)).toBe('yesterday') // 11:30 pm the night before
    expect(when('2026-12-23T19:00:00Z', now)).toBe('11 hours ago') // 12:30 am today
    expect(when('2026-12-24T05:59:50Z', now)).toBe('just now')
    expect(when('2026-12-20T06:00:00Z', now)).toBe('4 days ago')
    expect(when(null, now)).toBe('never')
  })
})
