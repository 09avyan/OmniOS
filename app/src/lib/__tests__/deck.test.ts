import { expect, it } from 'vitest'
import { DECK, deckFrom, progress, place } from '../../ui3/deck'

it('the progress measures against the target, else the best recent day, and never runs off the scale', () => {
  expect(progress(4000, 8000, [9000])).toEqual({ fill: 0.4, mark: 8000 })
  expect(progress(8000, 8000, [])).toEqual({ fill: 0.8, mark: 8000 })
  expect(progress(99999, 8000, []).fill).toBe(1)
  expect(progress(3500, null, [1000, 7000])).toEqual({ fill: 0.4, mark: 7000 })
  expect(progress(500, null, [0, 0])).toEqual({ fill: 0, mark: null })
  expect(progress(500, null, [])).toEqual({ fill: 0, mark: null })
})
it('there are always four different buttons', () => {
  for (const bad of [null, 'x', '{}', '[]', '[1,null]']) expect(deckFrom(bad)).toEqual(DECK)
  expect(deckFrom('["/maal","/maal","/orders"]')).toEqual(['/maal', '/orders', '/bolo?manual=1', '/udhaar?pay=1'])
  expect(place(DECK, 0, '/orders')).toEqual(['/orders', ...DECK.slice(1)])
  expect(place(DECK, 0, '/maal')).toEqual(['/maal', DECK[1], DECK[2], DECK[0]])
  expect(place(DECK, 1, DECK[1])).toEqual(DECK)
})
