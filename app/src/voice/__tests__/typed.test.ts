import { expect, it } from 'vitest'
import { splitQty } from '../typed'

it.each([
  ['maggi', 'maggi', null], ['2 maggi', 'maggi', 2], ['2maggi', 'maggi', 2], ['maggi 2', 'maggi', 2], ['5kg chawal', 'chawal', 5], ['5 kilo chawal', 'chawal', 5],
  ['1.5 l tel', 'tel', 1.5], ['500 g cheeni', 'cheeni', 0.5], ['maggi 70g', 'maggi 70g', null], ['२ मैगी', 'मैगी', 2], ['2', '2', null], ['0 maggi', '0 maggi', null], ['2 lux', 'lux', 2], ['2 good day', 'good day', 2], ['7up', '7up', null], ['2 7up', '7up', 2],
])('%s', (q, text, qty) => { const r = splitQty(q); expect([r.text, r.qty]).toEqual([text, qty]) })
