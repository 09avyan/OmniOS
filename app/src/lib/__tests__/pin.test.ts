import { expect, it } from 'vitest'
import { easyPin } from '../pin'
it('easy PINs are named, others pass', () => {
  for (const p of ['000000', '121212', '123123', '123456', '654321', '456789']) expect(easyPin(p)).toBe(true)
  for (const p of ['402817', '112358', '900000']) expect(easyPin(p)).toBe(false)
})
