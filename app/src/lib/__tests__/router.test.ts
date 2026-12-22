import { expect, it } from 'vitest'
import { lookOf } from '../router'

it('customer pages have the new look at every address, the shop app only under /v2, admin never', () => {
  for (const p of ['/s/balaji', '/o/tok', '/b/tok', '/k/tok']) {
    expect(lookOf(p)).toEqual({ base: '', ui2: true })
    expect(lookOf('/v2' + p)).toEqual({ base: '/v2', ui2: true })
  }
  for (const p of ['/', '/bolo', '/settings', '/orders', '/bill/1', '/admin', '/v2x']) expect(lookOf(p)).toEqual({ base: '', ui2: false })
  for (const p of ['/v2', '/v2/', '/v2/settings']) expect(lookOf(p)).toEqual({ base: '/v2', ui2: true })
  expect(lookOf('/v2/admin')).toEqual({ base: '/v2', ui2: false })
})
