import { expect, it } from 'vitest'
import { orderCode, REASONS, reasonOf, stageOf, unseen } from '../orders'

it('every order status sits in exactly one of the four tabs', () => {
  expect(['new', 'accepted', 'packing', 'ready', 'billing', 'done', 'cancelled', 'rejected'].map(stageOf)).toEqual(['new', 'pack', 'pack', 'ready', 'ready', 'old', 'old', 'old'])
})
it('the bell rings only for orders not seen before; when the app opens it speaks up for all that wait', () => {
  expect(unseen(null, ['a', 'b'])).toBe(2)
  expect(unseen(new Set(['a']), ['a'])).toBe(0)
  // one was taken and another came in at the same time: the count is the same, the bell still rings
  expect(unseen(new Set(['a']), ['b'])).toBe(1)
})
it('a reason stored in the owner\'s language is found again for the customer\'s language', () => {
  for (const r of REASONS) for (const w of Object.values(r.text)) expect(reasonOf(w)?.id).toBe(r.id)
  expect(reasonOf('something old')).toBeNull()
  expect(reasonOf(null)).toBeNull()
})
it('the order number is short and the same on both sides', () => expect(orderCode('a3f9c0de11')).toBe('A3F9'))
