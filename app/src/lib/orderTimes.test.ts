import { describe, expect, it } from 'vitest'
import { countPhones, minsLeft, reasonOf } from './orders'
import { keyBytes } from './push'

describe('online order times and no-shows', () => {
  it('counts whole minutes, never below 0', () => {
    const now = Date.parse('2026-12-23T10:00:00Z')
    expect(minsLeft('2026-12-23T10:29:01Z', now)).toBe(30)
    expect(minsLeft('2026-12-23T09:59:00Z', now)).toBe(0)
  })
  it('adds up one customer written with and without +91', () => expect(countPhones([{ phone: '919826012345' }, { phone: '9826012345' }, { phone: '9000000000' }])).toEqual({ 9826012345: 2, 9000000000: 1 }))
  it('knows the words the server stores when nobody answered (migration 0043)', () => expect(reasonOf('No reply from the shop')?.id).toBe('noreply'))
  it('reads the notification key without padding', () => expect([...keyBytes('_-8')]).toEqual([255, 239]))
})
