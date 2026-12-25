import { expect, it } from 'vitest'
import { changed, formOf, mobile, wrong, type Details } from '../shopDetails'

const d: Details = { name: 'Balaji', phone: null, area: 'Palasia', address: null, notice: null, weekly_off: null, show_phone: true, upi_id: null, logo: null, online_on: true, open_at: '08:00', close_at: '21:00', closed_today: false, slug: 'balaji', opens: null }
it('only what changed is sent; spaces around a word are not a change', () => {
  expect(changed({ ...formOf(d), area: ' Palasia ' }, d)).toEqual({})
  expect(changed({ ...formOf(d), notice: 'Diwali ', weekly_off: 0 }, d)).toEqual({ notice: 'Diwali', weekly_off: 0 })
})
it('a mobile number however it is typed; anything else is refused', () => {
  for (const s of ['9876543210', '+91 98765 43210', '098765-43210']) expect(mobile(s)).toBe('9876543210')
  for (const s of ['12345', '1234567890', '98765432101', 'abc']) expect(mobile(s)).toBe('')
})
it('what is wrong is named, empty number and UPI ID are allowed', () => {
  const f = formOf(d)
  expect(wrong(f)).toBe(null)
  expect(wrong({ ...f, name: ' ' })).toBe('name')
  expect(wrong({ ...f, phone: '123' })).toBe('phone')
  expect(wrong({ ...f, upi_id: '98765 ybl' })).toBe('upi_id')
  expect(wrong({ ...f, upi_id: '98765@ybl' })).toBe(null)
  expect(wrong({ ...f, open_at: '' })).toBe('open_at')
})
