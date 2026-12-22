import { describe, expect, it } from 'vitest'
import { planCard } from './HomeTools'
import { perDay } from './Money'
import type { PlanInfo } from '../../lib/plan'

const p = (x: Partial<PlanInfo>) => ({ plan: 'pilot', name: 'Pilot', source: 'pilot', ends_on: null, in_grace: false, days_left: null, limits: {}, features: [], usage: { receipts: 0, sarvam_sec: 0, ai_today: 0, phones: 1 }, is_pilot: true, plans: [], request: null, contact: null, ...x }) as PlanInfo
const win = { kind: 'collected' as const, rs: 500 }, DAY = 86400e3, now = 100 * DAY
describe('plan card on Home', () => {
  it('says one thing at a time', () => {
    expect(planCard(null, win, 0, false, now)).toBe(null)
    expect(planCard(p({}), null, 0, false, now)).toBe(null)              // no win, no nudge
    expect(planCard(p({}), win, 0, false, now)).toBe('nudge')
    expect(planCard(p({}), win, now - 2 * DAY, false, now)).toBe(null)   // at most every 3 days
    expect(planCard(p({ source: 'paid' }), win, 0, false, now)).toBe(null)
    expect(planCard(p({ source: 'paid', in_grace: true }), null, now, false, now)).toBe('grace')
    expect(planCard(p({ source: 'trial', days_left: 6 }), null, now, false, now)).toBe('trial')
    expect(planCard(p({ source: 'trial', days_left: 0 }), null, now, false, now)).toBe('ending')
    expect(planCard(p({ trial: { starts_on: 'a', ends_on: 'b' } }), null, now, false, now)).toBe('over')
    expect(planCard(p({ trial: { starts_on: 'a', ends_on: 'b' } }), null, now, true, now)).toBe(null)
  })
})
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
