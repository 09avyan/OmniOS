import { DELIVERY } from '../delivery'
import { TASKS } from '../../screens/desk/tasks'
import { expect, it } from 'vitest'
import { homeOk } from '../../screens/store/Basket'
import { perks } from '../../ui2/PlanStrip'
import { HOME } from '../custText'
import { mapUrl } from '../delivery'
import type { PlanInfo } from '../plan'

it('an address is needed, and an area only where the shop has set some', () => {
  const h = { address: '12, Gali 3', near: '', area: '' }
  expect(homeOk(h, [])).toBe(true)
  expect(homeOk({ ...h, address: '  12 ' }, [])).toBe(false)
  expect(homeOk(h, ['Sudama Nagar'])).toBe(false)
  expect(homeOk({ ...h, area: 'Old area' }, ['Sudama Nagar'])).toBe(false)
  expect(homeOk({ ...h, area: 'Sudama Nagar' }, ['Sudama Nagar'])).toBe(true)
})
it('the map link keeps the whole address and skips what is empty', () => {
  expect(mapUrl(['12, Gali 3 & 4', null, 'Indore'])).toBe('https://www.google.com/maps/search/?api=1&query=12%2C%20Gali%203%20%26%204%2C%20Indore')
})
it('the plan names home delivery with its staff accounts, only when the plan has it', () => {
  const p = (features: string[], staff = 3) => ({ features, limits: { phones: 2, staff, history_days: 14 } }) as unknown as PlanInfo['plans'][number], en = (_a: string, _b: string, c: string) => c
  expect(perks(p(['delivery']), en)).toEqual(['Home delivery with 3 staff accounts', '2 phones together'])
  expect(perks(p(['delivery'], 0), en)).toEqual(['Home delivery', '2 phones together']) // staff accounts not open yet
  expect(perks(p([]), en)).toEqual(['2 phones together'])
})
it('every delivery word exists in all three languages', () => {
  const keys = Object.keys(HOME.en).sort()
  expect(Object.keys(HOME.hi).sort()).toEqual(keys)
  expect(Object.keys(HOME.hinglish).sort()).toEqual(keys)
})
it('delivery stays hidden until it is finished: the admin has no task for it either', () => {
  expect(DELIVERY).toBe(false)
  expect(TASKS.some((x) => x.id === 'delivery')).toBe(false)
})
