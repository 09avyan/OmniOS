import { expect, it, vi } from 'vitest'
const rpc = vi.hoisted(() => vi.fn(async (fn: string) => ({ data: fn, error: null })))
vi.mock('../supabase', () => ({ pub: { rpc } }))
import { ask, askEarly } from '../early'
it('the early answer is used once and only for the page it was asked for', async () => {
  askEarly('/udhaar'); expect(rpc).toHaveBeenCalledTimes(0)
  askEarly('/s/Test-Dukaan'); expect(rpc).toHaveBeenLastCalledWith('store_public', { p_slug: 'test-dukaan' })
  await ask('order_status', { p_token: 'abc' }); expect(rpc).toHaveBeenCalledTimes(2)
  expect((await ask('store_public', { p_slug: 'test-dukaan' })).data).toBe('store_public'); expect(rpc).toHaveBeenCalledTimes(2)
  await ask('store_public', { p_slug: 'test-dukaan' }); expect(rpc).toHaveBeenCalledTimes(3)
})
it('no network is an error, not a crash', async () => { rpc.mockRejectedValueOnce(new Error('x')); expect((await ask('public_bill', { p_token: 'q' })).error).toBe(true) })
