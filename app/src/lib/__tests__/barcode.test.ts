import { expect, it } from 'vitest'
import { codeWatcher, packCode } from '../barcode'

it('takes real pack codes and refuses misread ones', () => {
  expect(packCode('8901030865275')).toBe('8901030865275')
  expect(packCode('8901030865257')).toBe(null) // two digits swapped
  expect(packCode('4006381333931')).toBe('4006381333931')
  expect(packCode('036000291452')).toBe('0036000291452')
  expect(packCode('96385074')).toBe('96385074')
  expect(packCode('4006381333932')).toBe(null)
  expect(packCode('https://x.in')).toBe(null)
  expect(packCode('00000000')).toBe(null)
})
it('counts a pack once while it is in view, and again when it comes back', () => {
  const w = codeWatcher(1200), a = '4006381333931', b = '96385074'
  expect(w(a, 0)).toBe(null)
  expect(w(a, 150)).toBe(a)
  for (let t = 300; t < 6000; t += 150) expect(w(a, t)).toBe(null)
  expect(w(null, 6500)).toBe(null) // blurred for a moment: the same pack
  expect(w(a, 6900)).toBe(null)
  expect(w(null, 8200)).toBe(null)
  expect(w(a, 8300) ?? w(a, 8450)).toBe(a) // a second pack of the same
  expect(w(b, 8600)).toBe(null)
  expect(w(b, 8750)).toBe(b)
})
