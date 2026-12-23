import { expect, it } from 'vitest'
import { clock, dayWord, keepSize, whenBy } from './when'

it('says time and day in India time, the way people say it', () => {
  const now = new Date('2026-12-22T20:00:00Z') // 1:30 am on the 23rd in India
  expect(clock('2026-12-22T10:35:00Z')).toBe('4:05\u00a0pm')
  expect(dayWord('2026-12-22T19:00:00Z', 'hinglish', now)).toBe('Aaj')
  expect(dayWord('2026-12-22T10:00:00Z', 'en', now)).toBe('Yesterday')
  expect(dayWord('2026-12-14T10:00:00Z', 'en', now)).toBe('14 Dec')
})

it('a size never breaks away from its unit', () => {
  expect(keepSize('Red Label Chai 250 g')).toBe('Red Label Chai 250\u00a0g')
  expect(keepSize('आशीर्वाद आटा 5 किलो')).toBe('आशीर्वाद आटा 5\u00a0किलो')
  expect(keepSize('7 garam masala')).toBe('7 garam masala')
})

it('whenBy adds the day once it is not today', () => {

  const now = new Date('2026-12-23T16:00:00Z') // 9:30 pm in India
  expect(whenBy('2026-12-23T17:00:00Z', 'en', now)).toBe('10:30\u00a0pm')
  expect(whenBy('2026-12-23T19:00:00Z', 'en', now)).toBe('tomorrow, 12:30\u00a0am')
  expect(dayWord('2027-01-02T05:00:00Z', 'en', now)).toBe('2 Jan 2027')
  expect(whenBy('2026-12-25T05:00:00Z', 'en', now)).toBe('25 Dec, 10:30\u00a0am')
})
