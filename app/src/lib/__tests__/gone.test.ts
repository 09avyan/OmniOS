import { expect, it } from 'vitest'
import { shopKeys } from '../gone'

it('a deleted shop leaves nothing on the phone, and the phone keeps what is its own', () => {
  const shop = ['omni-session', 'omni-store', 'omni-c:1:udhaar', 'omni-bill-queue', 'omni-tmp-ids', 'omni-plan', 'omni-code', 'omni-marks', 'omni-packed', 'omni-draft-1', 'omni-khata-sent:1', 'omni-last-shop']
  const own = ['omni-universe-v14', 'omni-dev', 'omni-lang', 'omni-cust-name', 'omni-my-orders', 'omni-cart-x', 'omni-admin', 'other-app']
  expect(shopKeys([...shop, ...own])).toEqual(shop)
})
