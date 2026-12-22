import { expect, it } from 'vitest'
import { linkId, lookOf } from '../router'

const look = (base: string, ui2: boolean, ui3 = false) => ({ base, ui2, ui3 })
it('customer pages have the new look at every address, the shop app only under /v2 and /v3, admin never', () => {
  for (const p of ['/s/balaji', '/o/tok', '/b/tok', '/k/tok']) {
    expect(lookOf(p)).toEqual(look('', true))
    expect(lookOf('/v2' + p)).toEqual(look('/v2', true))
    expect(lookOf('/v3' + p)).toEqual(look('/v3', true))
  }
  for (const p of ['/', '/bolo', '/settings', '/orders', '/bill/1', '/admin', '/v2x', '/v3x', '/v4']) expect(lookOf(p)).toEqual(look('', false))
  for (const p of ['/v2', '/v2/', '/v2/settings']) expect(lookOf(p)).toEqual(look('/v2', true))
  for (const p of ['/v3', '/v3/', '/v3/settings']) expect(lookOf(p)).toEqual(look('/v3', true, true))
  for (const v of ['/v2', '/v3']) expect(lookOf(v + '/admin')).toEqual(look(v, false))
})
it('a customer link still opens with something extra after it', () => {
  for (const p of ['/s/test-dukaan', '/s/test-dukaan/', '/s/test-dukaan/v2', '/s/test-dukaan.', '/s/%20test-dukaan%20']) expect(linkId(p)).toBe('test-dukaan')
  expect(linkId('/o/aB_c-9)')).toBe('aB_c-9')
  expect(linkId('/s/')).toBe('')
})
