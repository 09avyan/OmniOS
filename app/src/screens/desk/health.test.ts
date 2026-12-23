import { expect, it } from 'vitest'
import { change, healthOf } from './health'

it('sorts shops by when they were last used', () => {
  const now = Date.parse('2026-12-23T12:00:00Z'), at = (d: number) => new Date(now - d * 864e5).toISOString()
  expect(healthOf({ status: 'active', last_active: at(1) }, now)).toBe('busy')
  expect(healthOf({ status: 'active', last_active: at(5) }, now)).toBe('slow')
  expect(healthOf({ status: 'active', last_active: at(8) }, now)).toBe('quiet')
  expect(healthOf({ status: 'active', last_active: null }, now)).toBe('never')
  expect(healthOf({ status: 'paused', last_active: at(1) }, now)).toBe('paused')
})
it('compares a stretch with the one before, or says nothing when it cannot', () => {
  expect(change([1, 1, 2, 2], 2)).toEqual({ now: 4, pct: 100 })
  expect(change([1, 2], 2)).toEqual({ now: 3, pct: null })
  expect(change([0, 0, 5, 5], 2)).toEqual({ now: 10, pct: null })
})
