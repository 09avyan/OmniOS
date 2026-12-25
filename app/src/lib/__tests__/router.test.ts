import { expect, it } from 'vitest'
import { linkId, newAddress } from '../router'

it('links to the removed looks open the same page; admin and shop pages stay where they are', () => {
  for (const [from, to] of [['/v2', '/'], ['/v2/', '/'], ['/v2/bill/1', '/bill/1'], ['/v4/bolo', '/bolo'], ['/v3/s/balaji', '/s/balaji'], ['/v1', '/'], ['/v4/admin', '/admin']]) expect(newAddress(from)).toBe(to)
  for (const p of ['/', '/bolo', '/v2/admin', '/admin', '/v2x', '/s/v2', '/o/tok']) expect(newAddress(p)).toBe(null)
})
it('a customer link still opens with something extra after it', () => {
  for (const p of ['/s/test-dukaan', '/s/test-dukaan/', '/s/test-dukaan/v2', '/s/test-dukaan.', '/s/%20test-dukaan%20']) expect(linkId(p)).toBe('test-dukaan')
  expect(linkId('/o/aB_c-9)')).toBe('aB_c-9')
  expect(linkId('/s/')).toBe('')
  expect(linkId('/s')).toBe('') // the page where a customer finds their shop
})
