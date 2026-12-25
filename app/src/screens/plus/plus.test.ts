import { describe, expect, it } from 'vitest'
import { perDay } from './Money'

describe('gullak: how much each day', () => {
  const g = { goal_paise: 3000_00, saved_paise: 0, today_paise: 0, today: '2026-12-01', target_on: '2026-12-31' }
  it('splits what is left over the days left, in ₹10 steps', () => {
    expect(perDay(g)).toBe(100_00)
    expect(perDay({ ...g, saved_paise: 100_00, today_paise: 100_00 })).toBe(100_00) // today's own money does not change today's amount
    expect(perDay({ ...g, saved_paise: 2995_00 })).toBe(5_00)                       // never more than what is left
    expect(perDay({ ...g, saved_paise: 3000_00 })).toBe(0)
    expect(perDay({ ...g, target_on: '2026-11-01' })).toBe(3000_00)                 // date passed: all of it
  })
})
