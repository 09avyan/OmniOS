import { expect, it } from 'vitest'
import { JUST_MS, justSaved, setJust } from '../undo'

it('Home offers to take back the last bill for one minute only', () => {
  setJust({ id: 'a', total: 424, pay: 'cash', at: 1000 })
  expect(justSaved(1000 + JUST_MS - 1)?.id).toBe('a')
  expect(justSaved(1000 + JUST_MS)).toBeNull()
  setJust(null)
  expect(justSaved(1001)).toBeNull()
})
