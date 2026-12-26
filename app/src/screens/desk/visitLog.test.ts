import { expect, it } from 'vitest'
import { followUps, rank, today, type Saying, type Topic, type Visit } from './visitLog'

const say = (topic_id: string | null, o: Partial<Saying> = {}): Saying => ({ id: 'x', pos: 1, kind: 'problem', part: 'bill', said: 'x', weight: 2, topic_id, ...o })
const visit = (id: string, s: Saying[], o: Partial<Visit> = {}): Visit => ({ id, store_id: null, shop_name: 'Shop ' + id, person: null, phone: null, area: null, visited_on: '2026-12-26', how: 'visit', mood: null, pay: null, uses_now: null, note: null, next_step: null, next_on: null, next_done: false, created_at: '', merchant_sayings: s, ...o })
const topic = (id: string): Topic => ({ id, title: id, status: 'open', note: null })

it('ranks by different shops, not by how often one shop repeats itself', () => {
  const r = rank([topic('loud'), topic('wide'), topic('stuck'), topic('unused')], [
    visit('1', [say('loud'), say('loud'), say('wide'), say(null)], { store_id: 'A' }), visit('2', [say('loud'), say('stuck', { weight: 3 })], { store_id: 'A' }),
    visit('3', [say('wide'), say(null, { kind: 'like' })], { shop_name: 'Gupta ' }), visit('4', [say('wide')], { shop_name: 'gupta' })])
  expect(r.list.map((x) => [x.t.id, x.shops, x.stuck])).toEqual([['wide', 2, 0], ['stuck', 1, 1], ['loud', 1, 0]])
  expect([r.loose.length, r.likes.length]).toEqual([1, 1])
})
it('lists what is still to do by day', () => {
  const n = (id: string, next_on: string | null, next_done = false) => visit(id, [], { next_step: 'Call', next_on, next_done })
  expect(followUps([n('a', null), n('b', '2026-12-30'), n('c', '2026-12-27'), n('d', '2026-12-01', true), visit('e', [])]).map((v) => v.id)).toEqual(['c', 'b', 'a'])
  expect(today(Date.parse('2026-12-25T19:00:00Z'))).toBe('2026-12-26')
})
