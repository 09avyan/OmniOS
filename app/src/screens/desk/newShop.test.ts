import { expect, it } from 'vitest'
import { suggestId } from './Shops'

it('makes a valid Shop ID from the name, and none from a name without English letters', () => {
  expect(suggestId('Sharma Kirana Store', '42')).toBe('SHARMA42')
  expect(suggestId('Shri Balaji Traders', '07')).toBe('BALAJI07')
  expect(suggestId('Om Kirana', '11')).toBe('OM11')
  expect(suggestId('शर्मा किराना', '11')).toBe('')
  expect(suggestId('Vishwakarma', '99')).toMatch(/^[A-Z0-9]{4,8}$/)
})
