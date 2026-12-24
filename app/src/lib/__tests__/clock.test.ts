import { expect, it } from 'vitest'
import { clockIn } from '../custText'

it("shows the shop's Indian time on a phone set to another country", () => {
  const was = process.env.TZ; process.env.TZ = 'America/New_York'
  try { expect(clockIn('2030-01-04T02:30:00Z', 'en').replace(/\s/g, ' ')).toBe('Friday 8:00 am') } finally { process.env.TZ = was }
})
