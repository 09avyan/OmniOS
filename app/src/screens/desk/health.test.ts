import { expect, it } from 'vitest'
import { healthOf } from './health'

it('sorts shops by when they were last used', () => {
  const now = Date.parse('2026-12-23T12:00:00Z'), at = (d: number) => new Date(now - d * 864e5).toISOString()
  expect(healthOf({ status: 'active', last_active: at(1) }, now)).toBe('busy')
  expect(healthOf({ status: 'active', last_active: at(5) }, now)).toBe('slow')
  expect(healthOf({ status: 'active', last_active: at(8) }, now)).toBe('quiet')
  expect(healthOf({ status: 'active', last_active: null }, now)).toBe('never')
  expect(healthOf({ status: 'paused', last_active: at(1) }, now)).toBe('paused')
})
