import { expect, it } from 'vitest'
import { linkId, lookOf } from '../router'

it('everything has the new look, except the shop app under /v2 and admin', () => {
  for (const p of ['/s/balaji', '/o/tok', '/b/tok', '/k/tok']) {
    expect(lookOf(p)).toEqual({ base: '', ui2: true })
    expect(lookOf('/v2' + p)).toEqual({ base: '/v2', ui2: true })
  }
  for (const p of ['/', '/bolo', '/settings', '/orders', '/bill/1', '/v2x']) expect(lookOf(p)).toEqual({ base: '', ui2: true })
  for (const p of ['/v4', '/v4/', '/v4/bolo']) expect(lookOf(p)).toEqual({ base: '/v4', ui2: true })
  expect(lookOf('/v4/admin').ui2).toBe(false)
  for (const p of ['/v2', '/v2/', '/v2/settings', '/v2/admin']) expect(lookOf(p)).toEqual({ base: '/v2', ui2: false })
  expect(lookOf('/admin')).toEqual({ base: '', ui2: false })
})
it('a customer link still opens with something extra after it', () => {
  for (const p of ['/s/test-dukaan', '/s/test-dukaan/', '/s/test-dukaan/v2', '/s/test-dukaan.', '/s/%20test-dukaan%20']) expect(linkId(p)).toBe('test-dukaan')
  expect(linkId('/o/aB_c-9)')).toBe('aB_c-9')
  expect(linkId('/s/')).toBe('')
  expect(linkId('/s')).toBe('') // the page where a customer finds their shop
})
