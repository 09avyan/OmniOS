import { expect, it } from 'vitest'
import { stripKind } from '../../ui2/PlanStrip'
import type { PlanInfo } from '../plan'

const p = (x: Partial<PlanInfo>) => ({ source: 'free', in_grace: false, days_left: null, is_pilot: true, request: null, plans: [{ id: 'pilot_pro', name: 'Pilot Plus', month: 14900 }], ...x }) as PlanInfo
it('the first screen offers the plan to every shop that does not pay, and leaves paying shops alone', () => {
  expect(stripKind(null)).toBe(null)
  expect(stripKind(p({}))).toBe('offer')
  expect(stripKind(p({ source: 'pilot' }))).toBe('offer')
  expect(stripKind(p({ plans: [] }))).toBe(null)
  expect(stripKind(p({ source: 'trial', days_left: 0 }))).toBe('trial')
  expect(stripKind(p({ source: 'paid', days_left: 20 }))).toBe(null)
  expect(stripKind(p({ source: 'paid', in_grace: true }))).toBe('grace')
  expect(stripKind(p({ request: { plan: 'pilot_pro', cycle: 'month', at: '' } }))).toBe('asked')
})
